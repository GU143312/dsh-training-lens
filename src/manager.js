import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { review } from "./review.js";
import { realpath, stat } from "node:fs/promises";
import { basename, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const serverPath = fileURLToPath(
  new URL("../python/server.py", import.meta.url),
);
const invoke = promisify(execFile);
const pythonArgs = ["-E", "-B", "-X", "utf8", serverPath];
// Never resolve an interpreter via PATH or turn a venv symlink into its base Python.
export function isInterpreterPath(value) {
  if (
    typeof value !== "string" ||
    value.length > 4096 ||
    /[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/.test(value) ||
    !isAbsolute(value)
  )
    return false;
  if (
    process.platform === "win32" &&
    (!/^[a-z]:[\\/]/i.test(value) ||
      !/\.exe$/i.test(value) ||
      /[:*?"<>|]/.test(value.slice(2)))
  )
    return false;
  return (
    !/[\\/]$/.test(value) &&
    /^(?:python(?:\d+(?:\.\d+)?)?t?|pypy3?)(?:\.exe)?$/i.test(basename(value))
  );
}

function configuredPython(config, args) {
  if (
    "python" in args ||
    "settings" in args ||
    !isInterpreterPath(config.python)
  )
    throw new Error(
      "Save a trusted absolute Python path in Training Lens first. / 请先在训练视窗中保存可信 Python 解释器的绝对路径。",
    );
  return config.python;
}

export class MonitorManager {
  constructor(config = {}) {
    this.config = {
      python: "",
      port: 0,
      staleSeconds: 120,
      startupTimeoutMs: 60000,
      ...config,
    };
    this.current = null;
    this.queue = Promise.resolve();
    this.closed = false;
  }

  // Only the controller calls this after loading or committing profile settings.
  setPython(path) {
    this.config.python = path;
  }

  run(operation, args = {}) {
    const task = this.queue.then(() => {
      if (this.closed) throw new Error("Training Lens has been unloaded.");
      if (operation === "start") return this.start(args);
      if (operation === "status") return this.status();
      if (operation === "stop") return this.stop();
      if (operation === "check") return this.check(args);
      if (["runs", "metrics", "analyze"].includes(operation))
        return this.review(operation, args);
      throw new Error("Use start, status or stop.");
    });
    this.queue = task.catch(() => {});
    return task;
  }

  async check(args) {
    const python = configuredPython(this.config, args);
    const logdir = args.logdir ?? this.config.logdir;
    if (
      logdir &&
      (typeof logdir !== "string" ||
        !isAbsolute(logdir) ||
        logdir.includes("\0") ||
        logdir.length > 4096)
    )
      throw new Error(
        "Use an absolute log directory. / 请使用日志目录的绝对路径。",
      );
    try {
      const { stdout } = await invoke(
        python,
        [...pythonArgs, "--check", ...(logdir ? ["--logdir", logdir] : [])],
        {
          windowsHide: true,
          shell: false,
          timeout: Math.min(20000, this.config.startupTimeoutMs),
          maxBuffer: 16384,
        },
      );
      const info = JSON.parse(stdout.trim().split(/\r?\n/).at(-1));
      return {
        ...info,
        ready: Boolean(
          info.supported &&
            info.tensorboard &&
            ["events", "empty"].includes(info.directory),
        ),
      };
    } catch (error) {
      return {
        ready: false,
        python: null,
        tensorboard: null,
        directory: "unchecked",
        error: error.killed
          ? "timeout"
          : error.code === "ENOENT"
            ? "pythonMissing"
            : "pythonFailed",
      };
    }
  }

  async review(action, args) {
    const record = this.current;
    if (!record?.url || (await this.status()).state !== "running")
      throw new Error("Start a local dashboard first. / 请先启动本地看板。");
    return review(action, args, async (route) => {
      const response = await fetch(record.url + route, {
        signal: AbortSignal.timeout(15000),
        redirect: "error",
      });
      if (
        !response.ok ||
        this.current !== record ||
        response.headers.get("X-Training-Lens-Instance") !== record.instance
      )
        throw new Error(
          "Run unavailable. Refresh the list of runs and metrics.",
        );
      return response.json();
    });
  }

  async start(args) {
    const logdir = args.logdir || this.config.logdir;
    if (!logdir || !isAbsolute(logdir))
      throw new Error(
        "Provide an absolute TensorBoard log directory. / 请提供日志目录的绝对路径。",
      );
    const root = await realpath(logdir);
    if (!(await stat(root)).isDirectory())
      throw new Error("The log path must be a directory.");
    const port = args.port ?? this.config.port;
    if (!Number.isInteger(port) || port < 0 || port > 65535)
      throw new Error("Port must be 0 (automatic) or 1–65535.");
    const python = configuredPython(this.config, args);
    if (this.current) {
      if (
        this.current.root === root &&
        this.current.python === python &&
        this.current.requestedPort === port
      )
        return this.status();
      throw new Error(
        "A dashboard is already active. Stop it before changing its log directory or interpreter.",
      );
    }
    const instance = randomUUID();
    const child = spawn(
      python,
      [
        ...pythonArgs,
        "--logdir",
        root,
        "--port",
        String(port),
        "--stale-seconds",
        String(this.config.staleSeconds),
        "--parent-stdin",
      ],
      {
        shell: false,
        windowsHide: true,
        stdio: ["pipe", "pipe", "pipe"],
        env: {
          ...process.env,
          PYTHONUNBUFFERED: "1",
          PYTHONDONTWRITEBYTECODE: "1",
          TRAINING_LENS_INSTANCE: instance,
        },
      },
    );
    const record = {
      child,
      instance,
      root,
      python,
      requestedPort: port,
      url: null,
    };
    this.current = record;
    child.once("exit", () => {
      if (this.current === record) this.current = null;
    });
    child.stdin.on("error", () => {});
    try {
      await new Promise((resolve, reject) => {
        let stdout = "",
          stderr = "";
        const timer = setTimeout(
          () =>
            finish(
              new Error(
                "Dashboard startup timed out. Check Python and TensorBoard dependencies.",
              ),
            ),
          this.config.startupTimeoutMs,
        );
        const finish = (error) => {
          clearTimeout(timer);
          child.off("error", onError);
          child.off("exit", onExit);
          error ? reject(error) : resolve();
        };
        const onError = (error) =>
          finish(
            new Error(
              `Cannot start Python (${error.code || "spawn error"}). Configure the training environment interpreter.`,
            ),
          );
        const onExit = (code) =>
          finish(
            new Error(`Dashboard exited (${code}). ${stderr.slice(-1200)}`),
          );
        child.once("error", onError);
        child.once("exit", onExit);
        child.stderr.on("data", (chunk) => {
          stderr = (stderr + chunk.toString()).slice(-2000);
        });
        child.stdout.on("data", (chunk) => {
          stdout = (stdout + chunk.toString()).slice(-16000);
          let newline;
          while ((newline = stdout.indexOf("\n")) >= 0) {
            const line = stdout.slice(0, newline);
            stdout = stdout.slice(newline + 1);
            try {
              const ready = JSON.parse(line);
              if (
                ready.service !== "training-lens" ||
                ready.instance !== instance
              )
                continue;
              const url = new URL(ready.url);
              if (
                url.protocol !== "http:" ||
                url.hostname !== "127.0.0.1" ||
                !url.port
              )
                continue;
              record.url = url.origin;
              finish();
            } catch {
              /* Non-JSON library diagnostics are not readiness signals. */
            }
          }
        });
      });
      const status = await this.status();
      if (status.state !== "running")
        throw new Error("Dashboard did not pass readiness verification.");
      return status;
    } catch (error) {
      if (this.current === record) this.current = null;
      child.stdin.end();
      child.kill();
      throw error;
    }
  }

  async status() {
    const record = this.current;
    if (!record?.url) return { state: "stopped", service: "training-lens" };
    try {
      const response = await fetch(`${record.url}/api/health`, {
        redirect: "error",
        signal: AbortSignal.timeout(3000),
      });
      const health = await response.json();
      if (!response.ok || health.instance !== record.instance)
        throw new Error("Unexpected service");
      return {
        state: "running",
        service: "training-lens",
        url: record.url,
        logdir: record.root,
        pid: record.child.pid,
        readOnly: true,
        note: "Dashboard process only; this does not certify trainer health.",
      };
    } catch {
      return {
        state: "unreachable",
        service: "training-lens",
        url: record.url,
        note: "The owned dashboard is not responding. Stop it before restarting.",
      };
    }
  }

  async stop() {
    const record = this.current;
    if (!record) return { state: "stopped", service: "training-lens" };
    // Close only the owned monitor. Never kill by port, executable name or a stored PID.
    await new Promise((resolve) => {
      if (record.child.exitCode !== null || record.child.signalCode !== null)
        return resolve();
      const timer = setTimeout(() => record.child.kill(), 3000);
      record.child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      record.child.stdin.end();
    });
    if (this.current === record) this.current = null;
    return {
      state: "stopped",
      service: "training-lens",
      note: "Training processes are unchanged.",
    };
  }

  async dispose() {
    this.closed = true;
    await this.queue;
    await this.stop();
  }
}
