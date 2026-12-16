import { readFile, writeFile, rename, mkdir, rm } from "node:fs/promises";
import { dirname, isAbsolute } from "node:path";
import { randomUUID } from "node:crypto";
import { MonitorManager, isInterpreterPath } from "./manager.js";
import { ActivityWatcher } from "./activity.js";

export function validateSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid settings.");
  const allowed = ["python", "logdir", "port", "startMode"];
  if (Object.keys(value).some((key) => !allowed.includes(key)))
    throw new Error("Unknown setting.");
  const settings = {
    python: "",
    logdir: "",
    port: 0,
    startMode: "manual",
    ...value,
  };
  for (const field of ["python", "logdir"]) {
    if (
      typeof settings[field] !== "string" ||
      settings[field].length > 4096 ||
      settings[field].includes("\0")
    )
      throw new Error(`Invalid ${field}.`);
    settings[field] = settings[field].trim();
  }
  if (settings.python && !isInterpreterPath(settings.python))
    throw new Error(
      "Enter a trusted absolute Python path without arguments. / 请填写可信 Python 的绝对路径，不带命令行参数。",
    );
  if (settings.logdir && !isAbsolute(settings.logdir))
    throw new Error(
      "Use an absolute log directory. / 请使用日志目录的绝对路径。",
    );
  if (
    !Number.isInteger(settings.port) ||
    settings.port < 0 ||
    settings.port > 65535
  )
    throw new Error("Port must be 0–65535.");
  if (!["manual", "startup", "activity"].includes(settings.startMode))
    throw new Error("Invalid startup mode.");
  if (settings.startMode !== "manual" && !settings.logdir)
    throw new Error(
      "Configure a log directory before enabling automatic startup.",
    );
  return settings;
}

// A legacy PATH alias must not silently select an executable on upgrade.
function loadSettings(saved) {
  if (
    saved &&
    typeof saved === "object" &&
    !Array.isArray(saved) &&
    !isInterpreterPath(saved.python)
  ) {
    return validateSettings({ ...saved, python: "" });
  }
  return validateSettings(saved);
}

export class LensController {
  constructor(
    config = {},
    { stateFile, manager, watchIntervalMs = 5000 } = {},
  ) {
    this.settings = loadSettings({
      python: config.python || "",
      logdir: config.logdir || "",
      port: config.port ?? 0,
      startMode: config.startMode || "manual",
    });
    this.manager = manager || new MonitorManager({ ...config, python: "" });
    Object.assign(this, {
      stateFile,
      watchIntervalMs,
      paused: false,
      closed: false,
      error: null,
    });
    this.queue = Promise.resolve();
    this.ready = this.initialize();
  }
  async initialize() {
    try {
      if (this.stateFile) {
        try {
          this.settings = loadSettings(
            JSON.parse(await readFile(this.stateFile, "utf8")),
          );
        } catch (error) {
          if (error.code !== "ENOENT")
            throw new Error(`Cannot load saved settings: ${error.message}`);
        }
      }
      this.manager.setPython(this.settings.python);
      if (!this.closed) await this.arm();
    } catch (error) {
      this.error = error.message;
    }
  }
  launchOptions(args = {}) {
    if (!this.settings.python)
      throw new Error(
        "Save a trusted absolute Python path in Training Lens first. / 请先在训练视窗中保存可信 Python 解释器的绝对路径。",
      );
    return {
      logdir: args.logdir ?? this.settings.logdir,
      port: args.port ?? this.settings.port,
    };
  }
  async arm() {
    this.watcher?.stop();
    this.watcher = null;
    if (this.closed || this.paused || !this.settings.python) return;
    if (this.settings.startMode === "startup")
      await this.manager.run("start", this.launchOptions());
    if (this.settings.startMode === "activity") {
      this.watcher = new ActivityWatcher(
        this.settings.logdir,
        async () => {
          if (this.closed || this.paused) return;
          await this.manager.run("start", this.launchOptions());
          this.error = null;
        },
        (error) => {
          this.error = error.message;
        },
        this.watchIntervalMs,
      );
      await this.watcher.start();
    }
  }
  run(action, args = {}) {
    const task = this.queue.then(async () => {
      await this.ready;
      if (this.closed) throw new Error("Training Lens has been unloaded.");
      if (
        "python" in args ||
        ("settings" in args &&
          !["check", "save", "preparePython"].includes(action))
      )
        throw new Error("Interpreter overrides are not allowed.");
      if (action === "status") return this.status();
      if (action === "cancelPython") {
        if (this.pending?.ticket === args.ticket) this.pending = null;
        return null;
      }
      if (action === "check") {
        const draft = args.settings ? validateSettings(args.settings) : null;
        if (draft && draft.python !== this.settings.python)
          throw new Error(
            "Confirm and save the interpreter in Training Lens first. / 请先确认并保存解释器。",
          );
        return this.manager.run("check", this.launchOptions(draft || args));
      }
      if (["runs", "metrics", "analyze"].includes(action))
        return this.manager.run(action, args);
      this.error = null;
      if (action === "stop") {
        this.pending = null;
        this.paused = true;
        this.watcher?.stop();
        this.watcher = null;
        await this.manager.run("stop");
      } else if (action === "start") {
        await this.manager.run("start", this.launchOptions(args));
      } else if (["save", "preparePython", "confirmPython"].includes(action)) {
        // A confirmation consumes a short-lived, host-owned snapshot. The client
        // cannot change the path, directory or auto-start mode in the second call.
        const pending = this.pending;
        this.pending = null;
        let settings;
        if (action === "confirmPython") {
          if (
            !pending ||
            args.ticket !== pending.ticket ||
            Date.now() >= pending.expires
          )
            throw new Error(
              "Confirmation expired. Save again. / 确认已失效，请重新保存。",
            );
          settings = pending.settings;
        } else {
          settings = validateSettings(args.settings);
          if (action === "save" && settings.python !== this.settings.python)
            throw new Error(
              "Confirm the Python change first. / 请先确认更改 Python。",
            );
        }
        if (!settings.python)
          throw new Error(
            "Specify an absolute Python path. / 请填写 Python 绝对路径。",
          );
        const active = await this.manager.run("status");
        if (
          active.state !== "stopped" &&
          ["logdir", "python", "port"].some(
            (key) => settings[key] !== this.settings[key],
          )
        )
          throw new Error(
            "Stop the dashboard before changing its directory, Python or port. / 请先停止监控再更改目录、Python 或端口。",
          );
        if (action === "preparePython") {
          const ticket = randomUUID();
          this.pending = { ticket, settings, expires: Date.now() + 120000 };
          return {
            ticket,
            previous: this.settings.python,
            settings: { ...settings },
          };
        }
        if (this.stateFile) {
          await mkdir(dirname(this.stateFile), { recursive: true });
          const temporary = `${this.stateFile}.${randomUUID()}.tmp`;
          try {
            await writeFile(
              temporary,
              JSON.stringify(settings, null, 2) + "\n",
              { mode: 0o600 },
            );
            await rename(temporary, this.stateFile);
          } finally {
            await rm(temporary, { force: true });
          }
        }
        this.settings = settings;
        this.manager.setPython(settings.python);
        this.paused = false;
        await this.arm();
      } else throw new Error("Use start, status, stop or save.");
      return this.status();
    });
    this.queue = task.catch((error) => {
      this.error = error.message;
    });
    return task;
  }
  async status() {
    return {
      ...(await this.manager.run("status")),
      settings: { ...this.settings },
      watching: Boolean(this.watcher && !this.watcher.closed),
      autoPaused: this.paused,
      persistent: Boolean(this.stateFile),
      error: this.error,
    };
  }
  async dispose() {
    this.closed = true;
    this.watcher?.stop();
    await this.ready;
    this.watcher?.stop();
    await this.queue;
    await this.manager.dispose();
  }
}
