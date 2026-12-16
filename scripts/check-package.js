import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import assert from "node:assert/strict";
const manifest = JSON.parse(await readFile("package.json", "utf8"));
assert.equal(manifest.name, "dsh-training-lens");
assert.equal(manifest.dsh.bundle.patch, "./cordis.patch.yml");
assert.equal(manifest.dsh.client.platform, "web");
assert.equal(manifest.icon, manifest.exports["./icon"]);
assert.ok(manifest.files.includes("icon.svg"));
for (const entry of ["./client", "./typert", "./remote", "./icon"])
  await readFile(manifest.exports[entry]);
const server = await readFile("python/server.py", "utf8");
assert.ok(
  server.includes('VERSION = "' + manifest.version + '"'),
  "Dashboard and package version must agree",
);
for (const asset of await readdir("python/web")) {
  if (asset.endsWith(".js"))
    assert.ok(
      server.includes('"/' + asset + '"'),
      "Missing web asset route " + asset,
    );
}
const bundle = await readFile("dist/client.js", "utf8");
assert.ok(
  bundle.includes("data-offline") && bundle.includes("__ModuleLoader__.load"),
  "Missing offline or DSH entry",
);
assert.ok(
  !bundle.includes("__LENS_DEMO__") && !bundle.includes("__LENS_ICON__"),
  "Unresolved build constant",
);
assert.equal(
  manifest.scripts.prepare,
  undefined,
  "Package must ship runnable code without install hooks",
);
assert.equal(manifest.scripts.postinstall, undefined);
const roots = ["src", "python", "dist"];
async function visit(path) {
  for (const e of await readdir(path, { withFileTypes: true })) {
    const file = join(path, e.name);
    if (e.isDirectory()) {
      if (e.name !== "__pycache__") await visit(file);
      continue;
    }
    if (!/\.(js|py|html|css)$/.test(file)) continue;
    const source = await readFile(file, "utf8");
    assert(
      !/[A-Z]:[\\/](?:Users|Documents)[\\/]/i.test(source),
      `Personal path in ${relative(".", file)}`,
    );
    assert(
      !/(?:ghp_|github_pat_)[A-Za-z0-9_]{20,}/.test(source),
      `Credential-shaped value in ${file}`,
    );
  }
}
for (const path of roots) await visit(path);
for (const file of [
  "LICENSE",
  "README.md",
  "README.zh-CN.md",
  "requirements.txt",
  "CHANGELOG.md",
  "docs/cover.png",
  "docs/cover.en.png",
  "docs/VALIDATION.md",
  "docs/preview.png",
])
  await readFile(file);
console.log(
  "Package manifest, runnable entries and public source boundaries passed.",
);
