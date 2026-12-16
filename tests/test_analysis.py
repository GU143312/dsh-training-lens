"""Regression coverage for raw-step analysis, independently of any browser."""
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import urlopen

from python.analysis import display, normalize, statistics, focus, at_step
from python.server import preflight, EventStore, LocalHTTPServer, make_handler


def source(run, name, rows, axis="日志 step"):
    return run, name, rows, axis, "recent"


class RangeTests(unittest.TestCase):
    def test_latest_duplicate_equal_wall_and_missing_wall(self):
        rows = normalize([(101, 2, 7), (101, 2, 2), (99, 2, 100), (float("nan"), 2, 8)])
        self.assertEqual(rows, [[2, 2, 101]])

    def test_unequal_cadence_window_is_inclusive_and_first_rise_is_observed(self):
        train = [[i, i / 1000, 0] for i in range(0, 12001, 100)]
        val = [[7500, .1, 1], [8000, .32, 2], [8500, .32, 3], [9500, .36, 4],
               [11500, .58, 5]]
        data = focus([source("a", "validation/loss", val), source("a", "train/loss", train)], 4000)
        self.assertEqual((data["start"], data["end"]), (8000, 12000))
        self.assertEqual(data["lines"][0]["minimum"], val[1])
        self.assertEqual(data["lines"][0]["after_min"], val[3])
        self.assertEqual(data["pairs"][0]["fromMin"], [8000, .32, 8.0])
        self.assertEqual(data["pairs"][0]["last"], [11500, .58, 11.5])
        self.assertEqual(data["pairs"][0]["count"], 4)
        self.assertEqual(data["lines"][1]["count"], 41)
        cursor = focus([source("a", "validation/loss", val), source("a", "train/loss", train)],
                       span=4000, point=12000)
        self.assertEqual([line["point"] for line in cursor["lines"]], [None, train[-1]])

    def test_window_does_not_borrow_an_earlier_or_later_step(self):
        a = [[1, 1, 0], [4, .1, 1], [9, .3, 2], [11, None, 3]]
        b = [[1, 2, 0], [5, 2, 1], [9, .6, 2], [11, 0, 3], [14, 4, 4]]
        data = focus([source("a", "loss", a), source("b", "loss", b), source("c", "loss", None)], 8)
        self.assertEqual(data["pairs"][0]["first"], [9, .3, .6])
        self.assertEqual(data["pairs"][0]["count"], 1)
        self.assertIsNone(data["pairs"][0]["fromMin"])
        self.assertTrue(data["lines"][2]["missing"])
        self.assertEqual(data["lines"][1]["count"], 3)
        self.assertEqual(data["lines"][0]["invalid"], 1)
        self.assertIsNone(data["lines"][0]["latest"][1])

    def test_join_counts_include_shared_extremes_and_exclude_missing_or_nonfinite(self):
        a = [[i, v, 0] for i, v in enumerate([3, 1, 2, 1, 5, 8])]
        b = [[i, v, 0] for i, v in enumerate([4, 7, None, 3, 1, 0])]
        pair = focus([source("a", "loss", a), source("b", "loss", b)], summary=True)["pairs"][0]
        self.assertEqual(pair["count"], 5)
        self.assertEqual(pair["fromMinCount"], 4)
        self.assertEqual(pair["fromMaxCount"], 1)
        b[1][1] = None
        pair = focus([source("a", "loss", a), source("b", "loss", b)])["pairs"][0]
        self.assertEqual(pair["count"], 4)
        self.assertIsNone(pair["fromMinCount"])
        self.assertIsNone(pair["fromMin"])

    def test_breaks_remain_breaks_and_no_inference_across_nonfinite(self):
        rows = [[n, float(n), 0] for n in range(100)]
        # One break in each interval between first, high, low and last.
        for n in [1, 55, 75]:
            rows[n][1] = None
        rows[25][1], rows[74][1] = 200, -100
        sampled = display(rows, 7)
        self.assertLessEqual(len(sampled), 7)
        self.assertEqual(sum(point[1] is None for point in sampled), 3)
        self.assertIsNone(statistics(rows)["after_min"])
        self.assertEqual(statistics(rows)["after_max"], rows[26])

    def test_hidden_raw_point_and_shared_interval_remain_exact(self):
        a = [[i, float(i), 0] for i in range(20000)]
        b = [[i, None if i == 19999 else float(i * 2), 0] for i in range(100, 20000)]
        b[9901][1] = -1
        data = focus([source("a", "loss", b), source("b", "loss", a)])
        self.assertTrue(all(line["downsampled"] for line in data["lines"]))
        self.assertNotIn(a[10001], data["lines"][1]["points"])
        self.assertEqual(at_step(a, 10001), a[10001])
        self.assertIsNone(at_step(a, 20000))
        self.assertEqual(data["pairs"][0]["fromMin"], [10001, -1, 10001])
        self.assertEqual(data["pairs"][0]["last"][0], 19998)
        self.assertEqual(data["pairs"][0]["count"], 19899)

    def test_no_join_on_axis_mismatch_or_nonfinite_only(self):
        rows = [[1, 0, 0]]
        info = focus([source("a", "x", rows), source("b", "x", rows, "训练轮次"),
                      source("c", "x", [[1, None, 2]])], summary=True)
        self.assertIsNone(info["pairs"][0])
        self.assertIsNone(info["pairs"][1]["last"])
        self.assertIsNone(info["lines"][2]["minimum"])
        self.assertNotIn("points", info["lines"][0])
        json.dumps(info, allow_nan=False)


class EndpointTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.store = EventStore(self.root, cache_seconds=30)
        self.runs = ["run A", "中文+& ="]
        for run in self.runs:
            (self.root / run).mkdir()
            (self.root / run / "events.out.tfevents.check").touch()
            rows = [[i, float(i), 0] for i in range(3000)]
            self.store.raw[run] = {"train/x": rows}
        def read(run, directory):
            return {"series": {"train/x": statistics(self.store.raw[run]["train/x"])},
                    "config": {"training_epochs": 42}, "axis": "日志 step", "latest_wall": 1}
        self.store._read = read

    def test_preflight_directory_states_and_ignored_checkpoint(self):
        self.assertEqual(preflight(None)["directory"], "unset")
        self.assertEqual(preflight(self.root / "unknown")["directory"], "missing")
        empty = self.root / "empty"
        empty.mkdir()
        self.assertEqual(preflight(empty)["directory"], "empty")
        file = empty / "train.txt"
        file.touch()
        self.assertEqual(preflight(file)["directory"], "file")
        checkpoint = self.root / "checkpoint_000"
        checkpoint.mkdir()
        (checkpoint / "events.out.tfevents.fake").touch()
        data = preflight(self.root)
        self.assertEqual(data["directory"], "events")
        self.assertEqual(data["events"], 2)
        with patch("os.scandir", side_effect=PermissionError()):
            self.assertEqual(preflight(self.root)["directory"], "unreadable")

    def test_catalog_does_not_overwrite_full_cache(self):
        preview = self.store.catalog("run A")
        self.assertLessEqual(len(preview["series"]["train/x"]["points"]), 84)
        self.assertGreater(len(self.store.snapshot("run A")["series"]["train/x"]["points"]), 84)
        self.assertEqual(set(self.store.catalog("run A", True)), {"runs", "selected", "tags"})

    def test_unchanged_summaries_are_reused_and_cache_is_bounded(self):
        query = {"run": ["run A"], "metric": ["train/x"]}
        first = self.store.inspect(query)
        self.assertIs(self.store.inspect(query), first)
        (self.root / "run A" / "events.out.tfevents.check").write_bytes(b"appended")
        self.assertIsNot(self.store.inspect(query), first)
        for n in range(12):
            self.store.inspect({**query, "span": [str(n)]})
        self.assertLessEqual(len(self.store.focus_cache), 8)

    def test_exact_http_query_and_rejections(self):
        server = LocalHTTPServer(("127.0.0.1", 0), make_handler(self.store))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            for asset in ["app.js", "style.css", "metrics.js", "copy.js", "demo.js", "charts.js",
                          "insights.js", "export.js"]:
                with urlopen(base + "/" + asset) as response:
                    self.assertEqual(response.status, 200)
            def query(**other):
                params = {"run": self.runs[0], "metric": "train/x", "baseline": self.runs[1], **other}
                with urlopen(base + "/api/focus?" + urlencode(params, doseq=True)) as response:
                    self.assertEqual(response.headers["Cache-Control"], "no-store")
                    return json.load(response)
            info = query(span=50, summary=1)
            self.assertNotIn("points", info["lines"][0])
            self.assertNotIn("root", info)
            self.assertEqual(info["pairs"][0]["count"], 51)
            self.assertEqual(query(point=734)["lines"][1]["point"], [734, 734, 0])
            for invalid, status in [
                ({"run": "../"}, 404), ({"baseline": "../"}, 404),
                ({"baseline": ["a", "b", "c"]}, 400), ({"span": -8}, 400),
                ({"metric": ["x", "y"]}, 400), ({"point": "1.4"}, 400),
                ({"baseline": "run A"}, 400), ({"secondary": "validation/x"}, 400),
            ]:
                with self.subTest(invalid=invalid), self.assertRaises(HTTPError) as error:
                    query(**invalid)
                self.assertEqual(error.exception.code, status)
        finally:
            server.shutdown()
            server.server_close()
            thread.join()
