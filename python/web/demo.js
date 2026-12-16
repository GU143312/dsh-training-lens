// Synthetic fixtures. The offline build contains no TensorBoard logs.
const ids = [
  "SFT · run-03",
  "SFT · run-02",
  "RL · run-07",
  "SFT · train-only",
  "SFT · NaN",
];
const times = Array.from({ length: 121 }, (_, i) => i);
function dataset(run) {
  const index = ids.indexOf(run);
  if (index < 0) throw new Error("Unknown example");
  const rl = index === 2;
  const samples = rl
    ? [
        0.14, 0.21, 0.18, 0.3, 0.33, 0.31, 0.4, 0.42, 0.52, 0.45, 0.51, 0.58,
        0.61, 0.58, 0.65, 0.64, 0.71, 0.66, 0.72, 0.79, 0.77, 0.84, 0.81, 0.82,
      ]
    : [
        1.04, 0.96, 0.867, 0.811, 0.765, 0.73, 0.668, 0.562, 0.534, 0.521,
        0.458, 0.424, 0.403, 0.362, 0.361, 0.334, 0.318, 0.329, 0.372, 0.406,
        0.431, 0.475, 0.529, 0.584,
      ];
  const training = times.map((i) => {
    const delta =
      (Math.sin(i * 2.33) * 0.018 +
        Math.cos(i * 0.86) * 0.022 +
        Math.sin(i * 5.234) * 0.021) *
      (1 - (0.72 * i) / 120);
    const y = rl
      ? 0.147 + 0.815 * (1 - Math.exp(-i / 55)) + delta * 1.55
      : 0.095 + 0.925 * Math.exp(-i / (index === 1 ? 62 : 45)) + delta;
    return [100 * i, +y.toFixed(3)];
  });
  const evaluation = samples.map((y, i) => [
    500 * i,
    index === 1
      ? +(0.299 + 0.78 * Math.exp(-i / 7) + 0.018 * Math.sin(i)).toFixed(3)
      : index === 4 && (i === 13 || i === 23)
        ? null
        : y,
  ]);
  return {
    [rl ? "train/reward" : "train/loss"]: training,
    ...(index === 3
      ? {}
      : { [rl ? "eval/reward" : "validation/loss"]: evaluation }),
    "train/learning_rate": times.map((i) => [
      100 * i,
      Math.min(1, i / 12) *
        ((0.000019 * (1 + Math.cos((Math.PI * Math.max(0, i - 12)) / 108))) /
          2 +
          0.000001),
    ]),
    ...(rl
      ? { "train/episodes": times.map((i) => [100 * i, i * 48]) }
      : {
          "train/tokens_per_sec": times.map((i) => [
            100 * i,
            Math.floor(
              2180 +
                115 * Math.sin(i * 5.12) +
                67 * Math.cos(i * 0.8) +
                i * 1.3,
            ),
          ]),
        }),
  };
}
function stats(points = []) {
  const valid = points.filter((p) => Number.isFinite(p[1]));
  const low = valid.reduce((a, b) => (!a || a[1] > b[1] ? b : a), null);
  const high = valid.reduce((a, b) => (!a || a[1] < b[1] ? b : a), null);
  const change = (p) =>
    p && (points.find((row) => row[0] > p[0] && row[1] !== p[1]) ?? null);
  const after = (p) => (Number.isFinite(change(p)?.[1]) ? change(p) : null);
  return {
    count: points.length,
    invalid: points.length - valid.length,
    points,
    previous_finite: Number.isFinite(points.at(-1)?.[1])
      ? (valid.at(-2) ?? null)
      : null,
    minimum: low,
    best: high,
    first: points[0] ?? null,
    latest: points.at(-1) ?? null,
    after_min: after(low),
    after_max: after(high),
    downsampled: false,
  };
}
export function demoCatalog(run) {
  const selected = run || ids[0],
    raw = dataset(selected);
  return {
    selected,
    root: "demo:training-lens",
    runs: ids.map((id) => ({ id })),
    series: Object.fromEntries(
      Object.entries(raw).map(([name, rows]) => [name, stats(rows)]),
    ),
    freshness: "demo",
    latest_step: 12000,
    axis: "日志 step",
    warnings: [],
    config: {},
    generated_at: Date.now() / 1000,
  };
}
export function demoFocus(
  { run, metric, secondary, baselines = [], span = 0 },
  step,
) {
  const sources = [
    [run, metric],
    ...(baselines.length
      ? baselines.map((name) => [name, metric])
      : secondary
        ? [[run, secondary]]
        : []),
  ].map(([run, tag]) => ({ run, tag, rows: dataset(run)[tag] }));
  const end = span
    ? Math.max(
        ...sources
          .filter((s) => s.run === run)
          .map((s) => s.rows?.at(-1)?.[0] ?? 0),
      )
    : null;
  const start = span ? end - span : null;
  const lines = sources.map(({ run, tag, rows }) => {
    const points = (rows || []).filter(
      (p) => !span || (p[0] >= start && p[0] <= end),
    );
    return {
      run,
      tag,
      missing: !rows,
      freshness: "demo",
      axis: "日志 step",
      ...(step == null
        ? stats(points)
        : { point: points.find((p) => p[0] === step) ?? null }),
    };
  });
  const pairs =
    step != null
      ? []
      : lines.slice(1).map((line) => {
          const lookup = new Map(line.points);
          const shared = lines[0].points
            .filter(
              ([x, y]) => Number.isFinite(y) && Number.isFinite(lookup.get(x)),
            )
            .map(([x, y]) => [x, y, lookup.get(x)]);
          const anchor = (point) =>
            shared.findIndex((p) => p[0] === point?.[0]);
          const min = anchor(lines[0].minimum);
          const max = anchor(lines[0].best);
          return {
            count: shared.length,
            first: shared[0] ?? null,
            last: shared.at(-1) ?? null,
            fromMin: shared[min] ?? null,
            fromMax: shared[max] ?? null,
            fromMinCount: min < 0 ? null : shared.length - min,
            fromMaxCount: max < 0 ? null : shared.length - max,
          };
        });
  return { start, end, lines, pairs };
}
