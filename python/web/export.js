import { drawChart, fmt, stepText } from "./charts.js";

export function download(blob, report, type) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    "training-lens-" +
    (report.sample ? "demo-" : "") +
    report.generatedAt.slice(0, 10) +
    "." +
    type;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Render the same paths at a fixed resolution. No external fonts, libraries,
// HTML capture, filesystem metadata or network requests are needed.
async function raster(group, t, width, height) {
  const host = document.createElement("div");
  drawChart(host, { ...group, t, width, height });
  const svg = host.querySelector("svg");
  if (!svg) return null;
  svg.setAttribute("width", width * 2);
  svg.setAttribute("height", height * 2);
  svg.setAttribute("font-family", "Segoe UI, Microsoft YaHei, sans-serif");
  const xml = new XMLSerializer().serializeToString(svg);
  const image = new Image();
  const url = URL.createObjectURL(
    new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function png({ groups, report, title, summary, note, t }) {
  const width = 1100,
    height = 221 + groups.length * 389;
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  function rect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function text(
    value,
    x,
    y,
    px,
    color,
    bold = false,
    max = 1000,
    right = false,
  ) {
    ctx.fillStyle = color;
    ctx.font =
      (bold ? "600 " : "400 ") +
      px +
      "px Segoe UI, Microsoft YaHei UI, sans-serif";
    ctx.textAlign = right ? "right" : "left";
    let str = String(value)
      .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ")
      .slice(0, 256);
    if (ctx.measureText(str).width > max) {
      while (str.length > 1 && ctx.measureText(str + "…").width > max)
        str = str.slice(0, -1);
      str += "…";
    }
    ctx.fillText(str, x, y);
  }
  const ink = "#123d37",
    muted = "#53716b";
  rect(0, 0, width, height, 0, "#f3f7f5");
  rect(0, 0, width, 101, 0, ink);
  text("Training Lens", 40, 36, 17, "#9ce8cc", true);
  text(title, 40, 76, 26, "white", true, 680);
  text(
    report.sample ? t("demo") : "TensorBoard",
    1060,
    36,
    16,
    "#ffca9a",
    true,
    330,
    true,
  );
  text(
    report.generatedAt.slice(0, 19).replace("T", " ") + " UTC",
    1060,
    73,
    15,
    "#deeee8",
    false,
    330,
    true,
  );
  let y = 122;
  for (const group of groups) {
    rect(25, y, 1050, 371, 15, "white");
    const slot = 975 / group.lines.length;
    for (const [i, line] of group.lines.entries()) {
      const x = 56 + i * slot;
      const color = ["#00816e", "#cb6028", "#6665b2", "#346887"][line.color];
      rect(x, y + 28, 20, 4, 2, color);
      text(
        line.run + " · " + line.tag,
        x + 29,
        y + 35,
        16,
        ink,
        true,
        slot - 44,
      );
      text(fmt(line.latest?.[1], 5), x, y + 72, 24, color, true, slot * 0.45);
      if (line.latest)
        text(
          (line.axis === "训练轮次" ? t("epoch") : "Step") +
            " " +
            stepText(line.latest[0]),
          x + slot - 20,
          y + 70,
          14,
          muted,
          false,
          slot * 0.5,
          true,
        );
      else
        text(
          t(line.missing ? "missing" : "noPoints"),
          x + 32,
          y + 70,
          14,
          muted,
          false,
          slot - 50,
        );
    }
    const chart = await raster(group, t, 760, 190);
    if (chart) ctx.drawImage(chart, 49, y + 99, 1002, 250);
    else text(t("noValue"), 64, y + 200, 18, muted);
    y += 389;
  }
  text(summary, 41, y + 19, 19, ink, true, 1000);
  text(note, 41, y + 54, 14, muted, false, 1000);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG"))),
      "image/png",
    ),
  );
}
