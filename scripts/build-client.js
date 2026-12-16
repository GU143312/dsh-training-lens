import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const web = (file) => readFile("python/web/" + file, "utf8");
const { outputFiles } = await build({
  entryPoints: ["python/web/app.js"],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  charset: "utf8",
  legalComments: "none",
});
const policy =
  "default-src 'none'; img-src blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";
const css = await web("style.css");
const standalone = (await web("index.html"))
  .replace('<html lang="zh-CN">', '<html lang="zh-CN" data-offline>')
  .replace(
    /<meta charset="utf-8"\s*\/?>/,
    `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">`,
  )
  .replace(
    /<link rel="stylesheet" href="\/style\.css"\s*\/?>/,
    () => `<style>${css}</style>`,
  )
  .replace(
    '<script type="module" src="/app.js"></script>',
    () =>
      `<script>${outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script>`,
  );
if (
  !standalone.includes("Content-Security-Policy") ||
  !standalone.includes("<style>") ||
  !standalone.includes("<script>") ||
  !standalone.includes("data-offline")
)
  throw new Error("Offline entry points have changed");
if (process.argv.includes("--demo")) {
  await mkdir("artifacts", { recursive: true });
  await writeFile("artifacts/Training-Lens-demo.html", standalone);
}
await build({
  entryPoints: ["src/client.js"],
  outfile: "dist/client.js",
  bundle: true,
  format: "cjs",
  platform: "browser",
  target: "es2022",
  external: ["react"],
  define: {
    __LENS_DEMO__: JSON.stringify(standalone),
    __LENS_ICON__: JSON.stringify(
      "data:image/svg+xml," +
        encodeURIComponent(await readFile("icon.svg", "utf8")),
    ),
  },
  banner: {
    js: 'window.__ModuleLoader__.load({ id: "dsh-training-lens", factory(require) { const module = {exports: {}}; const exports = module.exports;',
  },
  footer: { js: "return module.exports; }});" },
});
