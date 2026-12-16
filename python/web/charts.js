// SVG drawing only. No statistics are calculated from plotted samples.
const palette = ["#00816e", "#cb6028", "#6665b2", "#346887"];
export function fmt(number, digits = 3) {
  if (!Number.isFinite(number)) return "—";
  const a = Math.abs(number);
  if (a !== 0 && (a < 0.001 || a >= 1e6)) return number.toExponential(2);
  return number.toLocaleString("en-US", { maximumFractionDigits: digits });
}
export const stepText = (number) =>
  Number.isFinite(number)
    ? number.toLocaleString("en-US", { maximumFractionDigits: 0 })
    : "—";
export const delta = (number) =>
  (Number.isFinite(number) && number > 0 ? "+" : "") + fmt(number);
function svg(parent, tag, attrs = {}, label) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs))
    element.setAttribute(key, String(value));
  if (label != null) element.textContent = label;
  if (parent) parent.append(element);
  return element;
}
function domain(lines) {
  let a = Infinity,
    b = -Infinity,
    lo = Infinity,
    hi = -Infinity;
  for (const line of lines)
    for (const [x, y] of line.points) {
      a = Math.min(x, a);
      b = Math.max(x, b);
      if (!Number.isFinite(y)) continue;
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
  if (a === b) {
    a -= 1;
    b += 1;
  }
  if (hi === lo) {
    const pad = Math.abs(lo) * 0.05 || 1;
    lo -= pad;
    hi += pad;
  }
  return { a, b, lo, hi };
}
function drawLine(parent, points, x, y, color, alpha = 0, mini = false) {
  const parts = [];
  let last = null,
    count = 0,
    dot;
  function flush() {
    if (count === 1)
      svg(parent, "circle", {
        cx: dot[0],
        cy: dot[1],
        r: mini ? 1.8 : 3,
        fill: color,
      });
    count = 0;
    last = null;
  }
  for (const [step, value] of points) {
    if (!Number.isFinite(value)) {
      flush();
      continue;
    }
    last = last === null ? value : alpha * last + (1 - alpha) * value;
    dot = [x(step), y(last)];
    parts.push(
      (count ? "L" : "M") + dot[0].toFixed(2) + "," + dot[1].toFixed(2),
    );
    count++;
  }
  flush();
  svg(parent, "path", {
    d: parts.join(" "),
    stroke: color,
    "stroke-width": mini ? 1.8 : 2.35,
    fill: "none",
    "stroke-linejoin": "round",
    "stroke-linecap": "round",
    "vector-effect": "non-scaling-stroke",
  });
}
export function sparkline(points, color) {
  const root = svg(null, "svg", {
    viewBox: "0 0 100 32",
    preserveAspectRatio: "none",
    "aria-hidden": "true",
  });
  const { a, b, lo, hi } = domain([{ points }]);
  if (Number.isFinite(lo))
    drawLine(
      root,
      points,
      (x) => 2 + (96 * (x - a)) / (b - a),
      (v) => 29 - (26 * (v - lo)) / (hi - lo),
      palette[color],
      0,
      true,
    );
  return root;
}
const label = (p, x, y, text, anchor = "middle", fill = "#617670", size = 11) =>
  svg(
    p,
    "text",
    { x, y, fill, "font-size": size, "text-anchor": anchor },
    text,
  );

export function drawChart(
  host,
  {
    lines,
    alpha,
    mark,
    caption,
    t,
    onStep,
    width = Math.max(180, host.clientWidth),
    height = Math.max(110, host.clientHeight),
  },
) {
  host.setAttribute("aria-label", caption + " · " + t("hover"));
  host.replaceChildren();
  host.onpointermove = host.onpointerdown = host.onkeydown = null;
  const { a, b, lo, hi } = domain(lines);
  if (!Number.isFinite(lo)) {
    const empty = document.createElement("div");
    empty.className = "placeholder";
    empty.textContent = t(lines.some((l) => l.count) ? "noValue" : "noPoints");
    host.append(empty);
    return { move() {} };
  }
  const root = svg(host, "svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": caption,
  });
  const intervals = height < 185 ? 3 : 4;
  const precision = Math.min(
    9,
    Math.max(1, 1 - Math.floor(Math.log10((hi - lo) / intervals))),
  );
  const ticks = Array.from(
    { length: intervals + 1 },
    (_, i) => lo + (i * (hi - lo)) / intervals,
  );
  let labels = ticks.map((n) => fmt(n, precision));
  if (new Set(labels).size < labels.length)
    labels = ticks.map((n) => n.toExponential(5));
  const left = Math.max(
    36,
    Math.max(...labels.map((s) => s.length)) * 6.2 + 11,
  );
  const right = width - (width < 440 ? 21 : 29),
    bottom = height - 28,
    top = 18;
  const x = (n) => left + ((right - left) * (n - a)) / (b - a),
    y = (n) => bottom - ((bottom - top) * (n - lo)) / (hi - lo);
  for (const [i, value] of ticks.entries()) {
    svg(root, "line", {
      x1: left,
      x2: right,
      y1: y(value),
      y2: y(value),
      stroke: "#e0e9e5",
      "stroke-dasharray": i ? "4 4" : "0",
    });
    label(root, left - 9, y(value) + 4, labels[i], "end");
  }
  const columns = Math.max(
    1,
    Math.min(6, Math.floor((right - left) / 68), b - a),
  );
  for (let i = 0; i <= columns; i++) {
    const value = Math.round(a + (i * (b - a)) / columns);
    let caption = stepText(value);
    if (caption.length > 6) caption = fmt(value / 1000, 1) + "k";
    label(
      root,
      x(value),
      height - 6,
      caption,
      i === columns && caption.length >= 7 ? "end" : "middle",
    );
  }
  const steps = [
    ...new Set(lines.flatMap((line) => line.points.map((p) => p[0]))),
  ].sort((a, b) => a - b);
  for (const line of lines) {
    const color = palette[line.color];
    drawLine(root, line.points, x, y, color, alpha);
    if (!alpha && line.points.length <= 45)
      for (const [step, value] of line.points)
        if (Number.isFinite(value))
          svg(root, "circle", {
            cx: x(step),
            cy: y(value),
            r: 2.35,
            fill: color,
          });
    const last = line.latest;
    if (last && Number.isFinite(last[1]) && !alpha)
      svg(root, "circle", {
        cx: x(last[0]),
        cy: y(last[1]),
        r: 4,
        stroke: "#fff",
        "stroke-width": 1.4,
        fill: color,
      });
  }
  if (mark?.point && mark.point[0] >= a && mark.point[0] <= b) {
    const cx = x(mark.point[0]),
      cy = y(mark.point[1]),
      color = palette[mark.color];
    const w = Math.min(width, mark.label.length * 7 + 29);
    const dx = Math.max(0, Math.min(width - w, cx - w / 2));
    const dy = cy > top + 34 ? cy - 36 : cy + 11;
    svg(root, "line", {
      x1: cx,
      x2: cx,
      y1: top,
      y2: bottom,
      stroke: color,
      "stroke-opacity": 0.4,
      "stroke-dasharray": "4 4",
    });
    svg(root, "circle", {
      cx,
      cy,
      r: 5,
      fill: color,
      stroke: "white",
      "stroke-width": 2,
    });
    svg(root, "rect", {
      x: dx,
      y: dy,
      width: w,
      height: 23,
      rx: 7,
      fill: mark.color === 1 ? "#fff0e4" : "#dcf5eb",
    });
    label(
      root,
      dx + w / 2,
      dy + 15.5,
      mark.label,
      "middle",
      mark.color === 1 ? "#994511" : "#006553",
      11,
    );
  }
  const cursor = svg(root, "g", { "aria-hidden": "true" });
  let current = mark?.point?.[0] ?? steps.at(-1);
  function move(step, rows) {
    cursor.replaceChildren();
    current = step;
    if (step < a || step > b) return;
    svg(cursor, "line", {
      x1: x(step),
      x2: x(step),
      y1: top,
      y2: bottom,
      stroke: "#31514b",
      "stroke-width": 1.1,
    });
    for (const line of lines) {
      const row = rows[line.index];
      if (Number.isFinite(row?.[1]))
        svg(cursor, "circle", {
          cx: x(step),
          cy: y(row[1]),
          r: 4.6,
          fill: "white",
          stroke: palette[line.color],
          "stroke-width": 2.5,
        });
    }
  }
  function activate(event) {
    const px = event.clientX - host.getBoundingClientRect().left;
    const nearest = steps.reduce((aa, bb) =>
      Math.abs(x(aa) - px) < Math.abs(x(bb) - px) ? aa : bb,
    );
    if (nearest !== current || !cursor.hasChildNodes()) onStep(nearest);
  }
  host.onpointermove = activate;
  host.onpointerdown = activate;
  host.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "End", "Home"].includes(e.key)) return;
    e.preventDefault();
    const i = steps.findIndex((s) => s >= current);
    const n =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? steps.length - 1
          : e.key === "ArrowLeft"
            ? i === -1
              ? steps.length - 1
              : i - 1
            : i < 0
              ? steps.length - 1
              : i + Number(steps[i] === current);
    onStep(steps[Math.max(0, Math.min(steps.length - 1, n))]);
  };
  return { move };
}
