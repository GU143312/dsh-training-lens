// Local-only DSH dialogue fixture. The model adapter sees only a synthetic
// prompt and an isolated test working directory. A canned reply drives each tool.
import { createServer } from "node:http";
import { resolve, join } from "node:path";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const cli = process.argv[2],
  pack = process.argv[3],
  python = process.env.TRAINING_LENS_TEST_PYTHON;
if (!cli || !pack || !python || !pack.endsWith(".tgz"))
  throw new Error(
    "Set TRAINING_LENS_TEST_PYTHON and pass the installed DSH lib/bin.js and a local plugin .tgz",
  );

const basePath = await mkdtemp(join(tmpdir(), "training-lens-roundtrip-"));
try {
  await verify(basePath);
} finally {
  await rm(basePath, {
    recursive: true,
    force: true,
    maxRetries: 4,
    retryDelay: 300,
  });
}
async function verify(root) {
  const cwd = join(root, "dialog");
  await mkdir(cwd);
  const env = { ...process.env };
  for (const name of Object.keys(env))
    if (/API_KEY|SECRET|PASSWORD|TOKEN|^DSH_|^DEEPSEEK_/i.test(name))
      delete env[name];
  const home = join(root, "dsh-home"),
    logdir = join(root, "events");
  env.DSH_HOME = home;
  env.DSH_TELEMETRY_DISABLED = "1";
  const run = promisify(execFile);
  const options = {
    cwd,
    env,
    windowsHide: true,
    shell: false,
    timeout: 120000,
  };
  await run(
    python,
    [
      "-B",
      fileURLToPath(new URL("./generate-demo.py", import.meta.url)),
      "--long-run",
      logdir,
    ],
    options,
  );
  await run(
    process.execPath,
    [resolve(cli), "plugin", "--profile", "headless", "add", resolve(pack)],
    options,
  );
  const focus = {
    run: "long-series",
    metric: "validation/loss",
    windowSteps: 5000,
  };
  // The interpreter is a trusted profile setting, never a model argument.
  await writeFile(
    join(home, "profiles", "headless", "cordis.patch.yml"),
    JSON.stringify([{ id: "training-lens", config: { python } }]) + "\n",
  );
  const sample = { logdir };
  const sequence = [
    { action: "check", ...sample },
    { action: "start", ...sample },
    { action: "runs" },
    { action: "metrics", run: focus.run },
    { action: "analyze", ...focus, secondary: "train/loss" },
    {
      action: "analyze",
      run: "synthetic-demo-2",
      baseline: "synthetic-demo-1",
      metric: "validation/loss",
    },
    { action: "stop" },
  ];
  let calls = 0,
    results = [],
    errors = [],
    total = 0;
  const server = createServer(async (req, res) => {
    try {
      if (
        req.method !== "POST" ||
        req.headers.host !== "127.0.0.1:" + server.address().port
      ) {
        res.writeHead(403);
        res.end();
        return;
      }
      let body = "";
      for await (const c of req) body += c;
      const data = JSON.parse(body);
      const tools = data.tools?.map((t) => t.name || t.function?.name) || [];
      const title = !tools.length;
      total++;
      if (total > 15) throw Error("too many requests");
      if (!title) {
        assert.ok(tools.includes("training_lens"), "tool absent");
        const blocks = data.messages
          .flatMap((m) => (Array.isArray(m.content) ? m.content : []))
          .filter((b) => b.type === "tool_result");
        if (calls > 0) {
          const last = blocks.at(-1);
          assert.ok(last, "missing tool result");
          const raw =
            typeof last.content === "string"
              ? last.content
              : last.content.map((x) => x.text).join("");
          let result;
          try {
            result = JSON.parse(raw);
          } catch {
            throw Error("Expected a JSON tool result");
          }
          console.log(
            "received",
            sequence[calls - 1].action,
            result.state || result.schema || result.ready || "listed",
          );
          if (result.state === "error")
            throw Error("tool returned " + result.message);
          results.push(result);
        }
      }
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      });
      const send = (event) =>
        res.write(
          "event: " + event.type + "\ndata: " + JSON.stringify(event) + "\n\n",
        );
      send({
        type: "message_start",
        message: {
          id: "local-" + total,
          type: "message",
          role: "assistant",
          model: "fixture",
          content: [],
          usage: { input_tokens: 4, output_tokens: 0 },
        },
      });
      const args = title ? null : sequence[calls];
      if (args) {
        send({
          type: "content_block_start",
          index: 0,
          content_block: {
            type: "tool_use",
            id: "trial-" + ++calls,
            name: "training_lens",
            input: {},
          },
        });
        send({
          type: "content_block_delta",
          index: 0,
          delta: {
            type: "input_json_delta",
            partial_json: JSON.stringify(args),
          },
        });
      } else {
        send({
          type: "content_block_start",
          index: 0,
          content_block: { type: "text", text: "" },
        });
        send({
          type: "content_block_delta",
          index: 0,
          delta: {
            type: "text_delta",
            text: title ? "Local test" : "TRAINING_LENS_DIALOG_OK",
          },
        });
      }
      send({ type: "content_block_stop", index: 0 });
      send({
        type: "message_delta",
        delta: {
          stop_reason: args ? "tool_use" : "end_turn",
          stop_sequence: null,
        },
        usage: { output_tokens: 6 },
      });
      send({ type: "message_stop" });
      res.end();
    } catch (error) {
      errors.push(error.message);
      console.log("fixture problem", error.message);
      res.writeHead(400);
      res.end("{}");
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  Object.assign(env, {
    DSH_HOME: home,
    DSH_TELEMETRY_DISABLED: "1",
    DEEPSEEK_BASE_URL: base,
    DEEPSEEK_SEARCH_BASE_URL: base,
    DEEPSEEK_API_KEY: "loopback-placeholder",
    NO_PROXY: "127.0.0.1,localhost",
  });
  const child = spawn(
    process.execPath,
    [
      resolve(cli),
      "headless",
      "Test training_lens locally with synthetic data only. Check, start, list runs and tags, analyze validation against training over the last 5000 steps, compare two runs, then stop.",
    ],
    {
      env,
      cwd,
      windowsHide: true,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let output = "";
  child.stdout.on("data", (b) => (output += b.toString()));
  child.stderr.resume();
  const deadline = setTimeout(() => child.kill(), 100000);
  try {
    const [code] = await once(child, "exit");
    console.log(
      "host",
      code,
      "results",
      results.length,
      "final text recognized",
      output.includes("TRAINING_LENS_DIALOG_OK"),
    );
    if (code !== 0 || !results.length)
      console.log(
        "Test host did not complete the conversation. Verify the host version and Python interpreter.",
      );
    assert.equal(code, 0);
    assert.deepEqual(errors, []);
    assert.ok(output.includes("TRAINING_LENS_DIALOG_OK"));
    assert.equal(results.length, 7);
    assert.equal(results[0].ready, true);
    assert.equal(results[1].state, "running");
    assert.equal(results[2].runs.total, 3);
    assert.equal(results[3].tags.total, 2);
    assert.deepEqual(results[4].range, [4000, 9000]);
    assert.equal(results[4].lines[0].minimum[0], 4321);
    assert.equal(results[4].lines[0].firstHigherAfterMin[0], 4322);
    assert.equal(results[4].comparedWithPrimary[0].full.end[0], 8999);
    assert.equal(results[4].comparedWithPrimary[0].full.count, 5000);
    assert.equal(results[4].comparedWithPrimary[0].fromMinimum.count, 4679);
    assert.equal(results[4].comparedWithPrimary[0].fromMaximum.count, 1);
    assert.equal(results[5].comparedWithPrimary[0].full.end[0], 200);
    assert.ok(!JSON.stringify(results[4]).includes(logdir));
    assert.equal(results[6].state, "stopped");
    console.log("PASS all 7 synthetic actions and assertions");
  } finally {
    clearTimeout(deadline);
    server.closeAllConnections();
    server.close();
  }
}
