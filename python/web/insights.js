// Shared by the loopback dashboard, the offline example and the DSH tool.
// Inputs are summaries of original events, never the paths drawn on screen.
import { describeMetric, resolveView } from "./metrics.js";

export function family(tag) {
  if (!/^[a-zA-Z0-9_.\s/-]+$/.test(String(tag))) return "";
  const key = String(tag)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(
      /\b(training|train|validation|valid|val|eval|evaluation|test)\b/g,
      "",
    )
    .trim()
    .replace(/ +/g, " ");
  if (
    [
      "mean reward",
      "rollout ep rew mean",
      "ep rew mean",
      "mcts mean reward",
    ].includes(key)
  )
    return "mean reward";
  if (key === "acc") return "accuracy";
  return /^(loss|reward|return|accuracy|success rate|precision|recall|f1|auc|mse|rmse|mae|perplexity)$/.test(
    key,
  )
    ? key
    : "";
}

export function compatible(a, b) {
  if (a === b && a) return true;
  return (
    Boolean(family(a)) &&
    family(a) === family(b) &&
    describeMetric(a).evaluation !== describeMetric(b).evaluation
  );
}

export function selection(view, tags) {
  const active = resolveView(view, tags);
  const partner = tags.find(
    (tag) => tag !== active.primary && compatible(active.primary, tag),
  );
  if (!view?.secondary)
    active.secondary =
      partner ||
      (active.secondary === active.primary
        ? tags.find((tag) => tag !== active.primary)
        : active.secondary);
  if (active.secondary === active.primary) active.secondary = "";
  return active;
}

export function focusQuery(
  { run, metric, secondary, baselines = [], span = 0 },
  step,
) {
  const q = new URLSearchParams({ run, metric, span: String(span) });
  if (baselines.length)
    for (const name of baselines) q.append("baseline", name);
  else if (secondary && secondary !== metric) q.set("secondary", secondary);
  if (step != null) q.set("point", step);
  return q;
}

export function referenceKey(tag, direction) {
  // 'none' shows an extreme without claiming an optimization objective.
  return direction === "min" ||
    (direction !== "max" && describeMetric(tag).loss)
    ? "minimum"
    : "best";
}

export function canOverlay(data) {
  const [first, ...others] = data.lines;
  return others.every(
    (line) => first.axis === line.axis && compatible(first.tag, line.tag),
  );
}

export function subtract(a, b) {
  return Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(a - b)
    ? a - b
    : null;
}

export function aligned(data, index = 0, key = "minimum") {
  const match = data.pairs[index];
  const a = data.lines[0],
    b = data.lines[index + 1];
  if (!match?.last || a.axis !== b.axis || !compatible(a.tag, b.tag))
    return null;
  const [start, count] =
    key === "minimum"
      ? [match.fromMin, match.fromMinCount]
      : key === "best"
        ? [match.fromMax, match.fromMaxCount]
        : [match.first, match.count];
  const end = match.last;
  const changes =
    start && start[0] < end[0]
      ? [subtract(end[1], start[1]), subtract(end[2], start[2])]
      : null;
  return {
    count: count ?? null,
    start,
    end,
    changes,
    difference: subtract(end[1], end[2]),
  };
}

export function alerts(data, rule) {
  const items = [];
  for (const [index, line] of data.lines.entries()) {
    if (line.missing) items.push({ index, code: "missing" });
    else if (!line.count) items.push({ index, code: "noPoints" });
    if (line.invalid)
      items.push({ index, code: "invalid", count: line.invalid });
    if (
      line.freshness === "stale" &&
      data.lines.findIndex((l) => l.run === line.run) === index
    )
      items.push({ index, code: "stale" });
    const value = line.latest?.[1];
    if (
      index === 0 &&
      rule?.tag === line.tag &&
      Number.isFinite(rule.limit) &&
      Number.isFinite(value) &&
      ((rule.op === "above" && value > rule.limit) ||
        (rule.op === "below" && value < rule.limit))
    )
      items.push({
        index,
        code: rule.op,
        limit: rule.limit,
        step: line.latest[0],
        value,
      });
    if (index > 0 && line.axis !== data.lines[0].axis)
      items.push({ index, code: "axisMismatch" });
  }
  return items;
}
const point = (row) => (row ? row.slice(0, 2) : null);
export function evidence(data, { sample = false, rule, generatedAt } = {}) {
  // Deliberately leave out paths, settings, configuration, event wall times and raw series.
  const lines = data.lines.map((line) => ({
    run: line.run,
    tag: line.tag,
    axis: line.axis === "训练轮次" ? "epoch" : "step",
    missing: line.missing,
    freshness: line.freshness,
    count: line.count,
    nonFinite: line.invalid,
    first: point(line.first),
    latest: point(line.latest),
    minimum: point(line.minimum),
    maximum: point(line.best),
    firstHigherAfterMin: point(line.after_min),
    firstLowerAfterMax: point(line.after_max),
    change: subtract(line.latest?.[1], line.first?.[1]),
  }));
  return {
    schema: "training-lens/v1",
    sample,
    generatedAt: generatedAt ?? new Date().toISOString(),
    range: [data.start, data.end],
    lines,
    comparedWithPrimary: data.pairs.map((_, i) => ({
      line: i + 1,
      full: aligned(data, i, "first"),
      fromMinimum: aligned(data, i, "minimum"),
      fromMaximum: aligned(data, i, "best"),
    })),
    alerts: alerts(data, rule),
    threshold: rule?.tag === lines[0]?.tag ? rule : null,
  };
}

const escape = (value) =>
  String(value)
    .replace(
      /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,
      " ",
    )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[\\\[\]*_~|#()!\x60]/g, "\\$&");
export function markdown(report, lang = "zh") {
  const t = (zh, en) => (lang === "zh" ? zh : en);
  const num = (v) =>
    Number.isFinite(v) ? String(Number(v.toPrecision(7))) : "—";
  const step = (p) => (p ? num(p[1]) + " @ " + String(p[0]) : "—");
  const out = [
    "# Training Lens · " + t("训练记录", "Training review"),
    "",
    (report.sample
      ? t(
          "**合成示例，非实验结果**",
          "**Synthetic example, not an experiment**",
        )
      : "TensorBoard") +
      " · " +
      report.generatedAt,
    "",
    report.range[0] == null
      ? t("全部记录", "All records")
      : report.range.join(" → "),
    "",
    t(
      "数据按实际记录步数统计。极值不代表最佳模型。",
      "Values use recorded steps. Extrema do not identify the best model.",
    ),
    "",
  ];
  for (const [i, line] of report.lines.entries()) {
    out.push(
      "## " + escape(line.run) + " · " + escape(line.tag),
      "",
      t("记录数", "Records") +
        " " +
        line.count +
        " · " +
        t("非有限值", "Non-finite") +
        " " +
        line.nonFinite +
        " · " +
        line.axis,
      "",
      t("首条", "First") +
        " " +
        step(line.first) +
        " → " +
        t("末条", "Latest") +
        " " +
        step(line.latest),
      "",
      t("最低", "Minimum") +
        " " +
        step(line.minimum) +
        " · " +
        t("最高", "Maximum") +
        " " +
        step(line.maximum),
      "",
      t("最低点后首次更高", "First higher after minimum") +
        " " +
        step(line.firstHigherAfterMin),
      "",
      t("最高点后首次更低", "First lower after maximum") +
        " " +
        step(line.firstLowerAfterMax),
      "",
    );
    const comparison = report.comparedWithPrimary[i - 1];
    if (!comparison) continue;
    if (!comparison.full) {
      out.push(
        t(
          "与主曲线没有可比较的共同记录。",
          "No comparable shared record with the primary line.",
        ),
        "",
      );
      continue;
    }
    const { end, difference } = comparison.full;
    out.push(
      t("末次共同记录", "Last shared step") +
        " " +
        end[0] +
        " · " +
        t("主曲线减本曲线", "Primary minus this line") +
        " " +
        num(difference),
      "",
    );
    const used = new Set();
    for (const item of [
      comparison.full,
      comparison.fromMinimum,
      comparison.fromMaximum,
    ]) {
      if (!item?.changes || used.has(item.start[0])) continue;
      used.add(item.start[0]);
      out.push(
        item.start[0] +
          " → " +
          item.end[0] +
          " · " +
          t("主曲线变化 / 本曲线变化", "Primary change / this line change") +
          " " +
          item.changes.map(num).join(" / "),
        "",
      );
    }
  }
  out.push("## " + t("提醒", "Alerts"), "");
  if (report.threshold)
    out.push(
      t("主指标规则", "Primary rule") +
        " " +
        report.threshold.op +
        " " +
        num(report.threshold.limit),
      "",
    );
  const names = {
    stale: "写入较早",
    invalid: "非有限值",
    missing: "未记录",
    noPoints: "区间无记录",
    above: "高于阈值",
    below: "低于阈值",
    axisMismatch: "横轴不同",
  };
  for (const item of report.alerts) {
    const l = report.lines[item.index];
    out.push(
      "- " +
        escape(l.run) +
        " · " +
        escape(l.tag) +
        " · " +
        t(names[item.code], item.code),
    );
  }
  if (!report.alerts.length) out.push(t("未触发", "None triggered"));
  out.push(
    "",
    t(
      "写入时间仅代表日志新鲜度。",
      "Log freshness alone does not establish trainer health.",
    ),
    "",
  );
  return out.join("\n");
}
