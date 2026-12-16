import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  appendFile,
  rm,
  utimes,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Context } from "@deepseek-ai/cordis";
import { TypertRegistry } from "@deepseek-ai/dsh-typert-registry";
import { TypertGatewayService } from "@deepseek-ai/dsh-api-gateway";
import { LensController, validateSettings } from "../src/controller.js";
import { ActivityWatcher } from "../src/activity.js";
import { TrainingLensService } from "../src/service.js";
import { TYPERT } from "../src/wire.js";

class FakeMonitor {
  state = "stopped";
  checks = 0;
  setPython(path) {
    this.interpreter = path;
  }
  starts = 0;
  async run(action, args) {
    if (action === "check" || action === "start") {
      assert.equal(Object.hasOwn(args, "python"), false);
      assert.ok(this.interpreter);
      if (action === "check") this.checks++;
    }
    if (action === "start" && this.state !== "running") {
      this.starts++;
      this.state = "running";
      this.args = args;
    }
    if (action === "stop") this.state = "stopped";
    return {
      state: this.state,
      ...(this.state === "running" ? { url: "http://127.0.0.1:12345" } : {}),
    };
  }
  async dispose() {
    await this.run("stop");
  }
}

test("settings persist per profile and startup uses the saved interpreter and directory", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-settings-"));
  const stateFile = join(dir, "training-lens.settings.json");
  const manager = new FakeMonitor();
  const first = new LensController({}, { stateFile, manager });
  let second;
  try {
    const settings = {
      python: join(dir, "python.exe"),
      logdir: dir,
      port: 0,
      startMode: "startup",
    };
    const { ticket } = await first.run("preparePython", { settings });
    assert.equal(manager.starts, 0);
    const result = await first.run("confirmPython", { ticket });
    assert.equal(result.state, "running");
    assert.equal(manager.starts, 1);
    assert.deepEqual(JSON.parse(await readFile(stateFile, "utf8")), settings);
    await first.dispose();
    const next = new FakeMonitor();
    second = new LensController({}, { stateFile, manager: next });
    assert.equal((await second.run("status")).state, "running");
    assert.equal(next.interpreter, settings.python);
    await assert.rejects(
      second.run("save", {
        settings: { ...settings, logdir: join(dir, "other") },
      }),
      /Stop/,
    );
    await assert.rejects(
      second.run("save", { settings: { ...settings, extra: true } }),
      /Unknown/,
    );
  } finally {
    await first.dispose();
    await second?.dispose();
    await rm(dir, { recursive: true, force: true });
  }
});

test("activity mode waits for missing logs, starts on writes, and explicit stop disarms it", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-watch-"));
  const logdir = join(dir, "future");
  const manager = new FakeMonitor();
  const controller = new LensController(
    { logdir, python: join(dir, "python.exe"), startMode: "activity" },
    { manager, watchIntervalMs: 60000 },
  );
  try {
    assert.equal((await controller.run("status")).watching, true);
    assert.equal(manager.starts, 0);
    await mkdir(logdir);
    const event = join(logdir, "events.out.tfevents.test");
    await writeFile(event, "first");
    await controller.watcher.poll();
    assert.equal(manager.starts, 1);
    await appendFile(event, "next");
    await controller.watcher.poll();
    assert.equal(manager.starts, 1);
    const oldWatcher = controller.watcher;
    const stopped = await controller.run("stop");
    assert.equal(stopped.watching, false);
    assert.equal(stopped.autoPaused, true);
    await appendFile(event, "later");
    await oldWatcher.poll();
    assert.equal(manager.state, "stopped");
    assert.equal(manager.starts, 1);
    await controller.dispose();
    await assert.rejects(controller.run("start"), /unloaded/);
  } finally {
    await controller.dispose();
    await rm(dir, { recursive: true, force: true });
  }
});

test("activity watch ignores old logs and checkpoint copies, but notices an appended event", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-old-"));
  let hits = 0;
  const errors = [];
  const watcher = new ActivityWatcher(
    dir,
    async () => hits++,
    (error) => errors.push(error),
    60000,
  );
  try {
    const event = join(dir, "events.out.tfevents.old");
    await writeFile(event, "old");
    await utimes(event, new Date(0), new Date(0));
    await mkdir(join(dir, "checkpoint-1"));
    await writeFile(
      join(dir, "checkpoint-1", "events.out.tfevents.copy"),
      "fresh",
    );
    await watcher.start();
    assert.equal(hits, 0);
    await appendFile(event, "new");
    await watcher.poll();
    assert.equal(hits, 1);
    assert.deepEqual(errors, []);
  } finally {
    watcher.stop();
    await rm(dir, { recursive: true, force: true });
  }
});

test("the real DSH Typert gateway accepts the launcher contract and rejects invalid wire input", async () => {
  const ctx = new Context();
  const manager = new FakeMonitor();
  const controller = new LensController({}, { manager });
  const provider = await ctx.plugin({
    apply(c) {
      c.provide("remoteAccess", { decide: () => ({ kind: "allow" }) });
    },
  });
  const registry = await ctx.plugin(TypertRegistry);
  const gateway = await ctx.plugin(TypertGatewayService, {});
  const owner = await ctx.plugin({
    inject: ["typert"],
    apply(c) {
      new TrainingLensService(c, controller);
      c.typert.register(TYPERT);
    },
  });
  const peer = {
    id: "lens-test",
    principal: { kind: "owner" },
    signal: new AbortController().signal,
  };
  const invoke = (args) =>
    ctx.typertGateway.invoke({
      namespace: "trainingLens",
      method: "control",
      args,
      peer,
    });
  try {
    const result = JSON.parse(
      await invoke({ request: JSON.stringify({ action: "status" }) }),
    );
    assert.equal(result.ok, true);
    assert.equal(result.value.state, "stopped");
    await assert.rejects(invoke({ request: 42 }));
    await assert.rejects(invoke({ request: "{}", extra: true }));
    assert.equal(
      JSON.parse(await invoke({ request: '{"action":"unknown"}' })).ok,
      false,
    );
    const rpc = async (value) =>
      JSON.parse(await invoke({ request: JSON.stringify(value) }));
    const settings = {
      python: join(tmpdir(), "python.exe"),
      logdir: tmpdir(),
      startMode: "startup",
    };
    for (const action of ["save", "check", "start"]) {
      assert.equal((await rpc({ action, settings })).ok, false);
      assert.equal((await rpc({ action, python: settings.python })).ok, false);
    }
    assert.equal(
      (await rpc({ action: "save", settings, confirmed: true })).ok,
      false,
    );
    // Even a permissive gateway cannot grant interpreter changes to a non-owner.
    const denied = JSON.parse(
      await ctx.typertGateway.invoke({
        namespace: "trainingLens",
        method: "control",
        args: {
          request: JSON.stringify({ action: "preparePython", settings }),
        },
        peer: { ...peer, principal: { kind: "guest" } },
      }),
    );
    assert.equal(denied.ok, false);
    assert.match(denied.message, /owner/);
    const proposal = await rpc({ action: "preparePython", settings });
    assert.equal(proposal.ok, true);
    const { ticket } = proposal.value;
    assert.equal(
      (await rpc({ action: "confirmPython", ticket, settings })).ok,
      false,
    );
    assert.equal(manager.starts, 0);
    assert.equal(manager.checks, 0);
    assert.equal((await rpc({ action: "confirmPython", ticket })).ok, true);
    assert.equal(manager.starts, 1);
    assert.equal(manager.interpreter, settings.python);
  } finally {
    await controller.dispose();
    await owner.dispose();
    await gateway.dispose();
    await registry.dispose();
    await provider.dispose();
  }
});

test("a changed interpreter is inert until the exact saved proposal is confirmed once", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-confirm-"));
  const stateFile = join(dir, "settings.json");
  const python = join(dir, "old", "python.exe"),
    next = join(dir, "new", "python.exe");
  const settings = { python: next, logdir: dir, port: 0, startMode: "manual" };
  const manager = new FakeMonitor();
  const c = new LensController({ python, logdir: dir }, { manager, stateFile });
  const prepare = () => c.run("preparePython", { settings });
  const commit = (ticket) => c.run("confirmPython", { ticket });
  try {
    await assert.rejects(c.run("check", { settings }), /Confirm/);
    await assert.rejects(c.run("save", { settings }), /Confirm/);
    for (const a of ["check", "start"])
      await assert.rejects(c.run(a, { python: next }), /overrides/);
    const first = await prepare();
    assert.equal(first.previous, python);
    assert.equal(first.settings.python, next);
    await c.run("cancelPython", { ticket: first.ticket });
    await assert.rejects(commit(first.ticket), /expired/);
    const expired = await prepare();
    c.pending.expires = Date.now() - 1;
    await assert.rejects(commit(expired.ticket), /expired/);
    const old = await prepare();
    await prepare();
    await assert.rejects(commit(old.ticket), /expired/);
    const stopped = await prepare();
    await c.run("stop");
    await assert.rejects(commit(stopped.ticket), /expired/);
    await assert.rejects(readFile(stateFile), { code: "ENOENT" });
    assert.equal(manager.interpreter, python);
    assert.equal(manager.checks + manager.starts, 0);
    const final = await prepare();
    final.settings.python = python;
    await commit(final.ticket);
    await assert.rejects(commit(final.ticket), /expired/);
    assert.deepEqual(JSON.parse(await readFile(stateFile, "utf8")), settings);
    assert.equal(manager.interpreter, next);
    await c.run("check");
    await c.run("start");
    assert.equal(manager.starts, 1);
    assert.equal(manager.checks, 1);
    await assert.rejects(
      c.run("preparePython", { settings: { ...settings, python } }),
      /Stop/,
    );
  } finally {
    await c.dispose();
    await rm(dir, { recursive: true, force: true });
  }
});

test("legacy aliases preserve settings but cannot run from PATH or arm automatic startup", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-upgrade-"));
  const stateFile = join(dir, "settings.json");
  try {
    for (const bad of [
      "python",
      "python3",
      "py",
      "./python",
      "../venv/python.exe",
      join(dir, "node.exe"),
      join(dir, "python.exe") + " --help",
      join(dir, "\u202epath", "python.exe"),
      ...(process.platform === "win32"
        ? ["\\python.exe", "C:python.exe", "\\\\server\\share\\python.exe"]
        : []),
    ]) {
      assert.throws(() => validateSettings({ python: bad }), /absolute Python/);
    }
    for (const startMode of ["startup", "activity"]) {
      const saved = { python: "python", logdir: dir, port: 1234, startMode };
      await writeFile(stateFile, JSON.stringify(saved));
      const manager = new FakeMonitor();
      const c = new LensController({}, { manager, stateFile });
      try {
        const status = await c.run("status");
        assert.deepEqual(status.settings, { ...saved, python: "" });
        assert.equal(status.watching, false);
        await assert.rejects(c.run("check"), /absolute Python/);
        await assert.rejects(c.run("start"), /absolute Python/);
        assert.equal(manager.starts + manager.checks, 0);
        assert.deepEqual(JSON.parse(await readFile(stateFile, "utf8")), saved);
      } finally {
        await c.dispose();
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
