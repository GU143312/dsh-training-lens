"""Read-only, loopback dashboard for existing TensorBoard scalar event files."""
from __future__ import annotations

import argparse
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
import socket
import sys
from pathlib import Path
import threading
import time
from urllib.parse import parse_qs, urlsplit


if __package__:
    from .analysis import normalize, statistics, summarize, focus, display
else:
    from analysis import normalize, statistics, summarize, focus, display


ALIASES = {
    "train_reward": ("Train/Mean reward", "MCTS/Mean reward", "rollout/ep_rew_mean"),
    "eval_reward": ("Evaluation/Mean reward", "eval/mean_reward"),
    "success": ("eval/success_rate", "Evaluation/Success rate"),
    "train_length": ("Train/Mean episode length", "MCTS/Mean episode length", "rollout/ep_len_mean"),
    "eval_length": ("Evaluation/Mean episode length", "eval/mean_ep_length"),
    "episodes": ("Train/Episodes total",),
    "samples": ("Train/Samples total",),
    "steps": ("Train/Steps total", "MCTS/Steps"),
    "throughput": ("Train/Steps_per_second", "MCTS/Throughput", "time/fps"),
    "pi_loss": ("Network/Pi loss", "train/policy_gradient_loss"),
    "v_loss": ("Network/V loss", "train/value_loss"),
    "eval_count": ("Evaluation/Episodes per epoch",),
}
CONFIG_KEYS = ("training_epochs", "num_rollout_workers", "logging_aggregation_epochs",
               "num_expansions", "train_batch_size", "learning_rate")
ASSETS = Path(__file__).with_name("web")
VERSION = "0.3.0"


class LocalHTTPServer(ThreadingHTTPServer):
    # Windows SO_REUSEADDR can bind an already-owned port; require exclusive use.
    allow_reuse_address = os.name != "nt"

    def server_bind(self):
        if os.name == "nt":
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def read_config(directory):
    """Expose only numeric display metadata, never arbitrary local config fields."""
    path = directory / "config.yaml"
    if not path.is_file() or path.is_symlink() or path.stat().st_size > 256_000:
        return {}, None
    try:
        import yaml
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return {}, "config_not_mapping"
        result = {k: data[k] for k in CONFIG_KEYS if isinstance(data.get(k), (int, float))
                  and not isinstance(data[k], bool) and math.isfinite(data[k])}
        return result, None
    except (ImportError, OSError, ValueError):
        return {}, "config_unavailable"
    except yaml.YAMLError:
        return {}, "config_invalid"


class EventStore:
    def __init__(self, logdir, stale_seconds=120, cache_seconds=60):
        self.root = Path(logdir).resolve(strict=True)
        if not self.root.is_dir():
            raise ValueError("--logdir 必须是目录")
        self.stale_seconds = stale_seconds
        self.cache_seconds = cache_seconds
        self.lock = threading.RLock()
        self.raw = {}
        self.focus_cache = OrderedDict()
        self.readers = OrderedDict()
        self.cached = {}

    def discover(self):
        runs = []
        for directory, dirs, files in os.walk(self.root, followlinks=False):
            dirs[:] = [d for d in dirs if not d.startswith((".", "checkpoint"))
                       and d not in {"__pycache__", "node_modules", "ray"}
                       and not Path(directory, d).is_symlink()]
            # TensorBoard opens the directory, not a filtered list of files.
            # Skip mixed directories containing a linked event as well.
            if any("tfevents" in f and Path(directory, f).is_symlink() for f in files):
                continue
            events = [Path(directory, f) for f in files if f.startswith("events.out.tfevents.")]
            if events:
                try:
                    runs.append({"id": Path(directory).relative_to(self.root).as_posix(),
                                 "modified": max(p.stat().st_mtime for p in events)})
                except OSError:
                    continue  # A writer may rotate/remove files during discovery.
        return sorted(runs, key=lambda r: (-r["modified"], r["id"]))

    @staticmethod
    def _stamp(directory):
        # Retain size/inode as well as mtime for rotated files and coarse clocks.
        files = {}
        for path in directory.iterdir():
            if path.name == "config.yaml" or path.name.startswith("events.out.tfevents."):
                stat = path.lstat()
                files[path.name] = (stat.st_ino, stat.st_size, stat.st_mtime_ns)
        return files

    def snapshot(self, run_id=None, *, runs=None):
        with self.lock:
            runs = self.discover() if runs is None else runs
            if not runs:
                return {"runs": [], "selected": None, "series": {}, "warnings": [],
                        "root": str(self.root), "generated_at": time.time()}
            run_id = run_id if run_id is not None else runs[0]["id"]
            # Run IDs are a discovered allowlist, never user-supplied filesystem paths.
            if run_id not in {r["id"] for r in runs}:
                raise KeyError("未找到该运行，请重新选择")
            directory = (self.root / run_id).resolve(strict=True)
            if not directory.is_relative_to(self.root):
                raise KeyError("运行目录超出日志范围")
            now = time.time()
            cache = self.cached.get(run_id)
            stamp = self._stamp(directory)
            if cache and stamp == cache[2] and now - cache[0] < self.cache_seconds:
                payload = dict(cache[1])
                if run_id in self.readers:
                    self.readers.move_to_end(run_id)
            else:
                # A removed, replaced or shortened event file is a new run.
                if cache and any(name != "config.yaml" and (
                        name not in stamp or stamp[name][0] != old[0] or stamp[name][1] < old[1]
                        or (stamp[name][1] == old[1] and stamp[name][2] != old[2]))
                        for name, old in cache[2].items()):
                    self.readers.pop(run_id, None)
                payload = self._read(run_id, directory)
                self.cached[run_id] = (now, payload, stamp)
                self.focus_cache.clear()
            payload = dict(payload, runs=runs, selected=run_id, root=str(self.root), generated_at=now)
            latest_wall = payload.get("latest_wall")
            age = max(0, now - latest_wall) if latest_wall is not None else None
            payload["age_seconds"] = age
            payload["freshness"] = "empty" if age is None else ("recent" if age <= self.stale_seconds else "stale")
            payload["stale_seconds"] = self.stale_seconds
            return payload

    def catalog(self, run_id=None, names_only=False):
        with self.lock:
            snapshot = self.snapshot(run_id)
            if names_only:
                return {"runs": snapshot["runs"], "selected": snapshot["selected"],
                        "tags": list(snapshot["series"])}
            # Card previews only. Never derive range statistics from these samples.
            snapshot["series"] = {tag: dict(data, points=display(data["points"], 84))
                                  for tag, data in snapshot["series"].items()}
            return snapshot

    def inspect(self, query):
        def single(key, fallback=None):
            values = query.get(key, [fallback])
            if len(values) != 1:
                raise ValueError("Repeated query parameter")
            return values[0]

        run = single("run")
        metric, secondary = single("metric"), single("secondary")
        baselines = query.get("baseline", [])
        span = int(single("span", "0"))
        point = int(single("point")) if "point" in query else None
        if (not run or not metric or len(baselines) > 2 or
                len(set([run] + baselines)) != len(baselines) + 1 or
                (secondary and (baselines or secondary == metric)) or
                not 0 <= span <= 10**12 or
                (point is not None and abs(point) > 2**53 - 1)):
            raise ValueError("Invalid focus")
        with self.lock:
            runs = self.discover()
            if not runs:
                raise KeyError("No runs")
            sources = []
            for name in [run] + baselines:
                info = self.snapshot(name, runs=runs)
                for tag in ([metric, secondary] if secondary else [metric]):
                    sources.append((name, tag, self.raw[name].get(tag), info["axis"], info["freshness"]))
            summary = single("summary") == "1"
            if point is not None or self.cache_seconds <= 0:
                return focus(sources, span, point, summary)
            key = (tuple((name, tag, freshness) for name, tag, _, _, freshness in sources),
                   span, summary)
            if key in self.focus_cache:
                self.focus_cache.move_to_end(key)
            else:
                self.focus_cache[key] = focus(sources, span, point, summary)
                while len(self.focus_cache) > 8:
                    self.focus_cache.popitem(last=False)
            return self.focus_cache[key]

    def _read(self, run_id, directory):
        from tensorboard.backend.event_processing.event_accumulator import EventAccumulator
        from tensorboard.util import tensor_util
        warnings = []
        if run_id not in self.readers:
            self.readers[run_id] = EventAccumulator(str(directory), size_guidance={"scalars": 0, "tensors": 0})
            while len(self.readers) > 4:
                old, _ = self.readers.popitem(last=False)
                self.cached.pop(old, None)
                self.raw.pop(old, None)
        self.readers.move_to_end(run_id)
        reader = self.readers[run_id]
        reader.Reload()
        tags = reader.Tags()
        raw = {}
        for tag in tags.get("scalars", []):
            raw[tag] = normalize((e.wall_time, e.step, e.value) for e in reader.Scalars(tag))
        # TF2 stores scalar summaries as tensors. Ignore images/text/histograms.
        try:
            tensor_tags = reader.PluginTagToContent("scalars")
        except KeyError:
            tensor_tags = {}
        for tag in tags.get("tensors", []):
            if tag not in tensor_tags or tag in raw:
                continue
            points = []
            for event in reader.Tensors(tag):
                try:
                    value = tensor_util.make_ndarray(event.tensor_proto)
                    if value.size == 1:
                        points.append((event.wall_time, event.step, float(value.reshape(-1)[0])))
                except (TypeError, ValueError):
                    continue
            raw[tag] = normalize(points)
        self.raw[run_id] = raw
        series = {tag: statistics(rows) for tag, rows in raw.items()}
        config, warning = read_config(directory)
        if warning:
            warnings.append(warning)
        metrics = {key: next((tag for tag in options if tag in series and series[tag]["count"]), None)
                   for key, options in ALIASES.items()}
        epoch_axis = ("Train/Steps total" in series and "Train/Seconds total" in series) or "MCTS/Steps" in series
        latest_step = max((s["latest"][0] for s in series.values() if s["latest"]), default=None)
        latest_wall = max((s["latest_wall"] for s in series.values() if s["latest_wall"] is not None), default=None)
        target = config.get("training_epochs") if epoch_axis else None
        if target is not None and (target <= 0 or target != int(target)):
            target = None
        return {"series": series, "metrics": metrics, "config": config, "warnings": warnings,
                "axis": "训练轮次" if epoch_axis else "日志 step", "latest_step": latest_step,
                "target": target, "latest_wall": latest_wall}


def make_handler(store):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.headers.get("Host", "").split(":")[0].lower() not in {"127.0.0.1", "localhost"}:
                self.respond(403, b"Local host only", "text/plain")
                return
            route = urlsplit(self.path)
            if route.path == "/api/health":
                health = {"service": "training-lens", "version": VERSION,
                          "instance": os.environ.get("TRAINING_LENS_INSTANCE", "standalone")}
                self.respond(200, json.dumps(health).encode(), "application/json")
                return
            if route.path in {"/api/snapshot", "/api/catalog", "/api/focus"}:
                try:
                    query = parse_qs(route.query, keep_blank_values=True, max_num_fields=12)
                    run = query.get("run", [None])[0]
                    if route.path == "/api/focus":
                        data = store.inspect(query)
                    elif route.path == "/api/catalog" and query.get("names") == ["runs"]:
                        data = {"runs": store.discover()}
                    elif route.path == "/api/catalog":
                        data = store.catalog(run, query.get("names") == ["1"])
                    else:
                        data = store.snapshot(run)
                    self.respond(200, json.dumps(data, ensure_ascii=False, allow_nan=False).encode(), "application/json")
                except ValueError:
                    self.respond(400, b'{"error":"Invalid request"}', "application/json")
                except KeyError:
                    self.respond(404, b'{"error":"Run not found"}', "application/json")
                except Exception as exc:
                    # Never render arbitrary file contents or an exception traceback.
                    print(f"Monitor read failed: {type(exc).__name__}", flush=True)
                    self.respond(503, json.dumps({"error": "暂时无法读取事件日志；页面会自动重试。"}, ensure_ascii=False).encode(), "application/json")
                return
            paths = {"/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript"),
                     "/insights.js": ("insights.js", "text/javascript"),
                     "/charts.js": ("charts.js", "text/javascript"),
                     "/demo.js": ("demo.js", "text/javascript"),
                     "/export.js": ("export.js", "text/javascript"),
                     "/copy.js": ("copy.js", "text/javascript"),
                     "/metrics.js": ("metrics.js", "text/javascript"),
                     "/style.css": ("style.css", "text/css")}
            if route.path not in paths:
                self.respond(404, b"Not found", "text/plain")
                return
            filename, mime = paths[route.path]
            self.respond(200, (ASSETS / filename).read_bytes(), mime)

        def respond(self, status, body, mime):
            self.send_response(status)
            self.send_header("Content-Type", mime + "; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Training-Lens-Instance", os.environ.get("TRAINING_LENS_INSTANCE", "standalone"))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; frame-ancestors http://127.0.0.1:* http://localhost:*")
            self.end_headers()
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass
    return Handler


def preflight(logdir):
    """Check dependencies and a bounded directory sample without running a server."""
    result = {"python": ".".join(map(str, sys.version_info[:3])),
              "supported": sys.version_info >= (3, 10),
              "tensorboard": None, "directory": "unset", "events": 0, "limited": False}
    try:
        import tensorboard
        from tensorboard.backend.event_processing import event_accumulator  # noqa: F401
        from tensorboard.util import tensor_util  # noqa: F401
        result["tensorboard"] = tensorboard.__version__
    except Exception:
        # A present but broken installation is not a working TensorBoard.
        pass
    if not logdir:
        return result
    root = Path(logdir)
    try:
        root = root.resolve(strict=True)
        if not root.is_dir():
            result["directory"] = "file"
            return result
        result["directory"] = "empty"
        queue = [(root, 0)]
        visited = 0
        while queue:
            directory, depth = queue.pop()
            with os.scandir(directory) as entries:
                for entry in entries:
                    visited += 1
                    if visited > 10000:
                        result["limited"] = True
                        return result
                    if entry.is_symlink():
                        continue
                    if entry.is_dir(follow_symlinks=False):
                        if (not entry.name.startswith((".", "checkpoint"))
                                and entry.name not in {"__pycache__", "node_modules", "ray"}):
                            if depth < 16:
                                queue.append((entry.path, depth + 1))
                            else:
                                result["limited"] = True
                    elif entry.name.startswith("events.out.tfevents.") and entry.is_file():
                        with open(entry.path, "rb") as event:
                            event.read(1)
                        result["events"] += 1
                        result["directory"] = "events"
    except FileNotFoundError:
        result["directory"] = "missing"
    except OSError:
        result["directory"] = "unreadable"
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--logdir", type=Path, help="已有 TensorBoard 日志目录（可含多个运行）")
    parser.add_argument("--check", action="store_true", help="Check Python, TensorBoard and event files")
    parser.add_argument("--port", type=int, default=0, help="0 chooses an available loopback port")
    parser.add_argument("--parent-stdin", action="store_true", help="Stop when the owning plugin closes stdin")
    parser.add_argument("--stale-seconds", type=int, default=120, help="仅标识日志新鲜度，不代表训练进程存活")
    args = parser.parse_args()
    if args.check:
        print(json.dumps(preflight(args.logdir)))
        return
    if not args.logdir:
        parser.error("--logdir is required")
    if sys.version_info < (3, 10):
        parser.error("Python 3.10+ required")
    if not 0 <= args.port <= 65535 or args.stale_seconds < 1:
        parser.error("port must be 0–65535; stale-seconds must be positive")
    try:
        # Load native numerical dependencies on the main thread before accepting
        # requests or starting the stdin watcher (important for Windows loaders).
        from tensorboard.backend.event_processing import event_accumulator  # noqa: F401
        from tensorboard.util import tensor_util  # noqa: F401
        store = EventStore(args.logdir, args.stale_seconds)
    except ImportError:
        parser.error("TensorBoard is missing. Use your training Python, or install this package's requirements.txt with that interpreter.")
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    server = LocalHTTPServer(("127.0.0.1", args.port), make_handler(store))
    ready = {"service": "training-lens", "url": f"http://127.0.0.1:{server.server_port}",
             "instance": os.environ.get("TRAINING_LENS_INSTANCE", "standalone")}
    print(json.dumps(ready), flush=True)
    if args.parent_stdin:
        def parent_watch():
            sys.stdin.buffer.read()
            server.shutdown()
        threading.Thread(target=parent_watch, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
