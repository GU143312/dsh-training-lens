import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { apply } from "../src/index.js";
import { review } from "../src/review.js";
import { MonitorManager } from "../src/manager.js";
import { demoCatalog, demoFocus } from "../python/web/demo.js";
const python = process.env.TRAINING_LENS_TEST_PYTHON;

function registered(config = {}) {
  let api, dispose;
  apply(
    {
      tools: {
        register: (t) => {
          api = t;
        },
      },
      effect: (fn) => (dispose = fn()),
    },
    config,
  );
  const call = async (action, params = {}) =>
    JSON.parse(await api.execute({ action, ...params }));
  return { call, dispose, api };
}

test("the chat tool cannot change saved settings and does not expose profile paths on status", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lens-private-"));
  const { call, dispose, api } = registered({ logdir: dir });
  try {
    assert.equal(api.name, "training_lens");
    assert.equal(Object.hasOwn(api.parameters, "python"), false);
    for (const action of ["check", "start"]) {
      const override = join(dir, "python.exe");
      for (const extra of [
        { python: override },
        { settings: { python: override } },
        { ticket: "impostor" },
      ]) {
        const out = await call(action, extra);
        assert.equal(out.state, "error");
        assert.doesNotMatch(JSON.stringify(out), /lens-private-/);
      }
    }
    for (const action of ["preparePython", "confirmPython"]) {
      await assert.rejects(call(action), { code: "INVALID_ARGS" });
    }
    const status = await call("status");
    assert.equal(status.state, "stopped");
    assert.equal(status.settings, undefined);
    assert.equal(status.logdir, undefined);
    await assert.rejects(call("save", { settings: {} }), {
      code: "INVALID_ARGS",
    });
    assert.equal(
      (await call("check", { settings: { python: "python" } })).state,
      "error",
    );
    assert.equal((await call("analyze")).state, "error");
    assert.equal(
      (await call("check", { python: "python --version" })).state,
      "error",
    );
    assert.equal(
      (await call("check", { python: process.execPath })).state,
      "error",
    );
    assert.equal((await call("check", { logdir: "." })).state, "error");
    assert.doesNotMatch(
      JSON.stringify(await call("start", { logdir: join(dir, "missing") })),
      /lens-private-/,
    );
  } finally {
    await dispose();
    await rm(dir, { recursive: true, force: true });
  }
});

test("analysis requires explicit run selection, matching metrics, safe windows and distinct baselines", async () => {
  const sample = demoCatalog(),
    run = sample.selected,
    metric = "validation/loss",
    baseline = sample.runs[1].id;
  const get = async (route) => {
    const u = new URL(route, "http://localhost");
    if (u.pathname === "/api/catalog")
      return {
        selected: run,
        runs: sample.runs,
        tags: Object.keys(sample.series),
      };
    const q = u.searchParams;
    assert.equal(q.get("summary"), "1");
    return demoFocus({
      run: q.get("run"),
      metric: q.get("metric"),
      secondary: q.get("secondary"),
      span: Number(q.get("span")),
      baselines: q.getAll("baseline"),
    });
  };
  for (const bad of [
    {},
    { run, metric, baseline: run },
    { run, metric, baseline, secondary: "train/loss" },
    { run, metric, secondary: "train/learning_rate" },
    { run, metric: "absent" },
    { run, windowSteps: -1 },
    { run, windowSteps: 1.2 },
    { run, metric: "x\nwrong" },
    { run, baseline: "not a run" },
  ]) {
    await assert.rejects(review("analyze", bad, get));
  }
  const result = await review("analyze", { run, windowSteps: 4000 }, get);
  assert.deepEqual(result.range, [8000, 12000]);
  assert.deepEqual(result.lines[0].minimum, [8000, 0.318]);
  assert.equal(result.lines.length, 2);
  assert.equal(
    (await review("analyze", { run, metric, baseline }, get)).lines[1].run,
    baseline,
  );
  assert.doesNotMatch(
    JSON.stringify(result),
    /points":|settings":|config":|root":/,
  );
});

test("tool catalog pagination is bounded even for long run and metric names", async () => {
  const tags = Array.from({ length: 73 }, (_, i) => "validation/tag-" + i);
  const get = async () => ({ selected: "run", runs: [{ id: "run" }], tags });
  assert.equal((await review("metrics", {}, get)).tags.nextOffset, 25);
  assert.equal(
    (await review("metrics", { offset: 50 }, get)).tags.nextOffset,
    null,
  );
  await assert.rejects(review("metrics", { offset: -2 }, get));
  tags.fill("a".repeat(1000));
  const page = await review("metrics", {}, get);
  assert.equal(page.tags.nextOffset, 8);
  assert.ok(JSON.stringify(page).length < 9000);
});

test(
  "preflight does not start a dashboard and classifies empty or missing log directories",
  { skip: !python },
  async () => {
    const root = await mkdtemp(join(tmpdir(), "lens-check-"));
    const manager = new MonitorManager({ python });
    try {
      const info = await manager.run("check", { logdir: root });
      assert.equal(info.directory, "empty");
      assert.equal(info.ready, true);
      assert.match(info.tensorboard, /^\d/);
      assert.match(info.python, /^3/);
      assert.equal(
        (await manager.run("check", { logdir: join(root, "future") }))
          .directory,
        "missing",
      );
      const other = join(root, "python.exe");
      await assert.rejects(
        manager.run("check", { python: other }),
        /absolute Python/,
      );
      await assert.rejects(
        manager.run("start", { logdir: root, python: other }),
        /absolute Python/,
      );
      const missing = new MonitorManager({ python: other });
      assert.equal((await missing.run("check")).error, "pythonMissing");
      await missing.dispose();
      const file = join(root, "not an event");
      await writeFile(file, "a");
      assert.equal(
        (await manager.run("check", { logdir: file })).directory,
        "file",
      );
      assert.equal(manager.current, null);
    } finally {
      await manager.dispose();
      await rm(root, { recursive: true, force: true });
    }
  },
);

test(
  "the actual registered tool inspects TensorBoard events and joins two runs without leaking raw data",
  { skip: !python, timeout: 60000 },
  async () => {
    const root = await mkdtemp(join(tmpdir(), "lens-chat-"));
    const logdir = join(root, "logs with space");
    const { call, dispose } = registered({ logdir, python });
    try {
      await promisify(execFile)(
        python,
        ["-B", resolve("scripts/generate-demo.py"), logdir],
        { windowsHide: true },
      );
      assert.equal((await call("check")).events, 2);
      const start = await call("start");
      assert.equal(start.state, "running", start.message);
      assert.equal(start.settings, undefined);
      const { runs } = await call("runs");
      assert.equal(runs.total, 2);
      assert.equal((await call("metrics")).state, "error");
      const [run, baseline] = runs.items.map((r) => r.id);
      assert.equal((await call("metrics", { run })).tags.total, 4);
      const data = await call("analyze", {
        run,
        metric: "validation/loss",
        secondary: "train/loss",
        windowSteps: 50,
      });
      assert.deepEqual(data.range, [150, 200]);
      assert.equal(data.lines[0].count, 51);
      assert.equal(data.comparedWithPrimary[0].full.count, 51);
      assert.equal(data.sample, false);
      assert.doesNotMatch(
        JSON.stringify(data),
        /lens-chat-|points":|root":|config":|latest_wall|logdir/,
      );
      const other = await call("analyze", {
        run,
        metric: "validation/loss",
        baseline,
      });
      assert.equal(other.lines[1].run, baseline);
      assert.equal(other.comparedWithPrimary[0].full.end[0], 200);
      assert.equal((await call("stop")).state, "stopped");
      assert.equal((await call("runs")).state, "error");
    } finally {
      await dispose();
      await rm(root, { recursive: true, force: true });
    }
  },
);
