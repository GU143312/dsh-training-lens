"""Statistics are always computed on original, deduplicated event steps."""
from bisect import bisect_left, bisect_right
import math


def finite(value):
    return float(value) if math.isfinite(value) else None


def normalize(points):
    """A resumed writer may repeat steps. Prefer newest wall time, then last write."""
    by_step = {}
    for wall, step, value in points:
        stamp = finite(wall)
        old = by_step.get(step)
        if old and old[2] is not None and (stamp is None or old[2] > stamp):
            continue
        by_step[step] = [int(step), finite(value), stamp]
    return sorted(by_step.values())


def display(rows, limit=1600):
    if len(rows) <= limit:
        return rows
    if limit < 7:
        raise ValueError("Display limit must be at least 7")
    shown = []
    # At most four samples and three breaks per bucket. Include both endpoints
    # so a missing value between adjacent buckets cannot become a solid line.
    size = math.ceil(len(rows) / (limit // 7))
    for start in range(0, len(rows), size):
        chunk = rows[start:start + size]
        indices = {0, len(chunk) - 1}
        good = [i for i, row in enumerate(chunk) if row[1] is not None]
        if good:
            indices.update((min(good, key=lambda i: chunk[i][1]),
                            max(good, key=lambda i: chunk[i][1])))
        previous = -1
        for index in sorted(indices):
            gap = next((i for i in range(previous + 1, index) if chunk[i][1] is None), None)
            if gap is not None:
                shown.append(chunk[gap])
            shown.append(chunk[index])
            previous = index
    return shown


def step_of(row):
    return row[0]


def at_step(rows, step):
    index = bisect_left(rows, step, key=step_of)
    return rows[index] if index < len(rows) and rows[index][0] == step else None


def next_change(rows, extreme):
    """First different record after the earliest extreme, never across NaN/Inf."""
    if extreme:
        for i in range(bisect_right(rows, extreme[0], key=step_of), len(rows)):
            if rows[i][1] is None:
                break
            if rows[i][1] != extreme[1]:
                return rows[i]
    return None


def statistics(rows, limit=1600):
    valid = [p for p in rows if p[1] is not None]
    low = min(valid, key=lambda p: p[1], default=None)
    high = max(valid, key=lambda p: p[1], default=None)
    latest = rows[-1] if rows else None
    result = {"count": len(rows), "invalid": len(rows) - len(valid),
              "first": rows[0] if rows else None, "latest": latest,
              "best": high, "minimum": low,
              "after_min": next_change(rows, low), "after_max": next_change(rows, high),
              "previous_finite": valid[-2] if len(valid) > 1 and latest[1] is not None else None,
              "latest_wall": max((p[2] for p in rows if p[2] is not None), default=None)}
    if limit:
        shown = display(rows, limit)
        result.update(points=shown, downsampled=len(shown) < len(rows))
    return result


def summarize(points, limit=1600):
    return statistics(normalize(points), limit)


def alignment(left, right, primary):
    """Exact join of finite events. Never interpolate or match nearest steps."""
    result = {"count": 0, "first": None, "last": None, "fromMin": None, "fromMax": None}
    before_min = before_max = None
    i = j = 0
    while i < len(left) and j < len(right):
        step, value, _ = left[i]
        other_step, other, _ = right[j]
        if step == other_step and value is not None and other is not None:
            point = [step, value, other]
            result["count"] += 1
            result["first"] = result["first"] or point
            result["last"] = point
            if step == primary["minimum"][0]:
                result["fromMin"] = point
                before_min = result["count"] - 1
            if step == primary["best"][0]:
                result["fromMax"] = point
                before_max = result["count"] - 1
        i += int(step <= other_step)
        j += int(step >= other_step)
    # Each count includes the anchor itself. An unshared extreme has no interval.
    result["fromMinCount"] = None if before_min is None else result["count"] - before_min
    result["fromMaxCount"] = None if before_max is None else result["count"] - before_max
    return result


def focus(sources, span=0, point=None, summary=False):
    """Each source is (run id, tag, normalized rows or None, axis, freshness)."""
    run = sources[0][0]
    end = max((rows[-1][0] for name, _, rows, _, _ in sources if name == run and rows),
              default=None)
    start = end - span if span and end is not None else None
    lines, pairs = [], []
    for name, tag, raw, axis, freshness in sources:
        rows = raw or []
        if start is not None:
            rows = rows[bisect_left(rows, start, key=step_of):bisect_right(rows, end, key=step_of)]
        base = {"run": name, "tag": tag, "missing": raw is None, "axis": axis,
                "freshness": freshness}
        if point is not None:
            lines.append(dict(base, point=at_step(rows, point)))
            continue
        line = dict(base, **statistics(rows, 0 if summary else 1600))
        if not lines:
            primary_rows = rows
        else:
            pairs.append(alignment(primary_rows, rows, lines[0]) if axis == lines[0]["axis"] else None)
        lines.append(line)
    return {"start": start, "end": end if start is not None else None,
            "lines": lines, "pairs": pairs}
