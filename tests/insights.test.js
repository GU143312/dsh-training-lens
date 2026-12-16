import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  selection,
  compatible,
  referenceKey,
  evidence,
  focusQuery,
  aligned,
  alerts,
  canOverlay,
  markdown,
} from "../python/web/insights.js";
import { normalizeView } from "../python/web/metrics.js";
import { demoCatalog, demoFocus } from "../python/web/demo.js";

const runs = demoCatalog().runs.map((r) => r.id);
const metric = "validation/loss",
  secondary = "train/loss";
const sample = demoFocus({ run: runs[0], metric, secondary });
test("a custom range survives normalization and is scoped to recorded axis steps", () => {
  assert.equal(normalizeView({ recentSteps: 5000 }).recentSteps, 5000);
  for (const value of [Infinity, 0, -9, 2.4, 1e13, "1e5"])
    assert.equal(normalizeView({ recentSteps: value }).recentSteps, 4000);
  const recent = demoFocus({ run: runs[0], metric, secondary, span: 5000 });
  assert.equal(recent.start, 7000);
  assert.equal(recent.lines[1].count, 51);
});
test("names suggest a matching pair without assuming the objective", () => {
  const tags = [
    "validation/accuracy",
    metric,
    "optimizer/learning_rate",
    secondary,
  ];
  const resolved = selection({ scene: "supervised" }, tags);
  assert.equal(resolved.primary, metric);
  assert.equal(resolved.secondary, secondary);
  assert.equal(resolved.direction, "none");
  assert.equal(referenceKey(metric, resolved.direction), "minimum");
  assert.equal(referenceKey(metric, "max"), "best");
  assert.equal(
    selection({ primary: metric, secondary: metric }, tags).secondary,
    "",
  );
  assert.equal(
    selection({ primary: "missing", secondary: "x" }, tags).primary,
    "missing",
  );
  assert.equal(
    selection({ primary: metric, secondary: "validation/accuracy" }, tags)
      .secondary,
    "validation/accuracy",
  );
});

test("different scales, axes and ambiguous metric families never auto-overlay", () => {
  for (const [a, b] of [
    ["train/loss", "val/mse"],
    ["validation/loss", "train/policy_loss"],
    ["eval/mean_reward", "train/reward"],
    ["train/accuracy", "eval/f1"],
    ["custom/a", "custom/b"],
  ])
    assert.equal(compatible(a, b), false);
  for (const [a, b] of [
    ["train/loss", "val_loss"],
    ["Train/Mean reward", "Evaluation/Mean reward"],
    ["train/acc", "eval/accuracy"],
    ["eval/mean_reward", "rollout/ep_rew_mean"],
    ["custom/a", "custom/a"],
  ])
    assert.equal(compatible(a, b), true);
  const mismatch = structuredClone(sample);
  mismatch.lines[1].axis = "训练轮次";
  mismatch.pairs[0] = null;
  assert.equal(canOverlay(mismatch), false);
  assert.equal(aligned(mismatch), null);
  assert.equal(alerts(mismatch)[0].code, "axisMismatch");
});

test("fine-tuning example reproduces the intended readout on actual common steps", () => {
  assert.deepEqual(sample.lines[0].minimum, [8000, 0.318]);
  assert.deepEqual(sample.lines[0].after_min, [8500, 0.329]);
  const result = aligned(sample);
  assert.deepEqual(result.end, [11500, 0.584, 0.156]);
  assert.equal(result.changes[0].toFixed(3), "0.266");
  assert.equal(result.changes[1].toFixed(3), "-0.090");
  assert.equal(sample.lines[1].latest[0], 12000);
  assert.deepEqual(
    demoFocus({ run: runs[0], metric, secondary }, 8100).lines.map(
      (l) => l.point,
    ),
    [null, [8100, 0.261]],
  );
  const recent = demoFocus({ run: runs[0], metric, secondary, span: 4000 });
  assert.equal(recent.start, 8000);
  assert.equal(recent.end, 12000);
  assert.equal(recent.lines[0].first[0], 8000);
});

test("exported intervals count only their shared records, including both endpoints", () => {
  const pair = evidence(sample).comparedWithPrimary[0];
  assert.equal(pair.full.count, 24);
  assert.equal(pair.fromMinimum.count, 8);
  assert.equal(pair.fromMaximum.count, 24);
  const reversed = demoFocus({
    run: runs[0],
    metric: secondary,
    secondary: metric,
  });
  const missing = evidence(reversed).comparedWithPrimary[0];
  assert.equal(missing.full.count, 24);
  assert.equal(missing.fromMinimum.start, null);
  assert.equal(missing.fromMinimum.count, null);
  assert.equal(missing.fromMinimum.changes, null);
});

test("three runs compare separately and do not borrow unrelated or absent values", () => {
  const data = demoFocus({
    run: runs[0],
    metric,
    baselines: [runs[1], runs[4]],
  });
  assert.equal(data.lines.length, 3);
  assert.equal(aligned(data, 0).end[0], 11500);
  assert.equal(aligned(data, 1).end[0], 11000);
  assert.equal(data.lines[2].latest[1], null);
  assert.deepEqual(alerts(data), [{ index: 2, code: "invalid", count: 2 }]);
  assert.equal(
    aligned(demoFocus({ run: runs[0], metric, baselines: [runs[3]] })),
    null,
  );
  assert.equal(alerts(demoFocus({ run: runs[3], metric }))[0].code, "missing");
  assert.equal(
    selection({}, Object.keys(demoCatalog(runs[2]).series)).primary,
    "eval/reward",
  );
});

test("thresholds are strict, scoped and cannot convert null to zero", () => {
  const rule = { tag: metric, op: "above", limit: 0.5 };
  assert.equal(alerts(sample, rule)[0].value, 0.584);
  assert.deepEqual(alerts(sample, { ...rule, limit: 0.584 }), []);
  assert.deepEqual(alerts(sample, { ...rule, tag: secondary }), []);
  assert.equal(
    alerts(demoFocus({ run: runs[4], metric }), {
      tag: metric,
      op: "below",
      limit: 1,
    }).length,
    1,
  );
  assert.deepEqual(
    normalizeView({
      rules: [null, rule, { ...rule, op: "bad" }, { ...rule, limit: Infinity }],
    }).rules,
    [rule],
  );
  const offline = structuredClone(sample);
  offline.lines.forEach((l) => (l.freshness = "stale"));
  assert.deepEqual(alerts(offline), [{ index: 0, code: "stale" }]);
});

test("reports use a fixed schema, remove raw wall times, escape labels and avoid duplicate intervals", () => {
  const data = structuredClone(sample);
  data.root = "internal_path";
  data.config = { private: "sensitive_config" };
  data.lines[0].run = "<b>demo</b>\n# [link](file:///tmp)";
  data.lines[0].latest.push(123456789);
  const report = evidence(data, { sample: true });
  const text = JSON.stringify(report);
  assert.doesNotMatch(
    text,
    /internal_path|sensitive_config|123456789|points|wall_time/,
  );
  assert.equal(report.sample, true);
  const md = markdown(report);
  assert.doesNotMatch(md, /<b>|\n# \[link\]/);
  assert.match(md, /合成示例/);
  assert.equal(md.split("\n8000 → 11500 ·").length - 1, 1);
  assert.equal(md.split("\n0 → 11500 ·").length - 1, 1);
  assert.match(markdown(report, "en"), /Synthetic example/);
});

test("range query treats unicode labels and punctuation as data", () => {
  const names = ["a+= &", "中文#run"];
  const q = focusQuery(
    {
      run: "a & b",
      metric: "train/MSE+1",
      baselines: names,
      secondary: "ignored",
      span: 5000,
    },
    0,
  );
  assert.equal(q.get("point"), "0");
  assert.deepEqual(q.getAll("baseline"), names);
  assert.equal(q.has("secondary"), false);
  assert.equal(new URLSearchParams(String(q)).get("metric"), "train/MSE+1");
});

test("HTML contains every dashboard control and every translated static label", async () => {
  const html = await readFile("python/web/index.html", "utf8");
  const source = await readFile("python/web/app.js", "utf8");
  const { copy } = await import("../python/web/copy.js");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const match of source.matchAll(/\$\("([^"]+)"\)/g))
    assert.ok(ids.includes(match[1]), match[1]);
  for (const match of html.matchAll(/data-t="([^"]+)"/g))
    assert.equal(copy[match[1]]?.length, 2, match[1]);
});
