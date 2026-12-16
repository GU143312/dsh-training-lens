import {
  GROUPS,
  SCENES,
  MAX_PINS,
  describeMetric,
  filterMetrics,
  normalizeView,
  loadView,
  saveView,
  viewKey,
} from "./metrics.js";
import {
  selection,
  family,
  canOverlay,
  compatible,
  referenceKey,
  aligned,
  alerts,
  focusQuery,
  subtract,
  evidence,
  markdown,
} from "./insights.js";
import { demoCatalog, demoFocus } from "./demo.js";
import { drawChart, sparkline, fmt, stepText, delta } from "./charts.js";
import { download, png } from "./export.js";
import { copy } from "./copy.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const offline = document.documentElement.hasAttribute("data-offline");
const cache = new Map();
let storage;
try {
  storage = window.localStorage;
} catch {
  /* Sandboxed DSH example uses session memory. */
}
function setting(name, value) {
  try {
    if (value !== undefined) storage.setItem("training-lens:" + name, value);
    return storage.getItem("training-lens:" + name);
  } catch {
    return null;
  }
}
let lang = (
  params.get("lang") ||
  setting("lang") ||
  (offline ? document.documentElement.lang : navigator.language)
).startsWith("zh")
  ? "zh"
  : "en";
const t = (id) => copy[id]?.[lang === "zh" ? 0 : 1] ?? id;
const set = (id, str) => {
  $(id).textContent = str;
};
const visible = (id, on) => {
  $(id).hidden = !on;
};
const press = (element, on) =>
  element.setAttribute("aria-pressed", String(Boolean(on)));
const node = (type, cls = "", value) => {
  const el = document.createElement(type);
  if (cls) el.className = cls;
  if (value != null) el.textContent = value;
  return el;
};
const labelFor = (tag) => {
  const k = family(tag),
    phase = describeMetric(tag).evaluation ? "eval" : "train";
  if (
    !describeMetric(tag).evaluation &&
    !/(^|[\W_])(train|training|rollout|mcts)(?=$|[\W_])/i.test(tag)
  )
    return tag;
  if (k === "loss" || k === "accuracy" || k.includes("reward"))
    return t(
      phase + (k === "loss" ? "Loss" : k === "accuracy" ? "Acc" : "Reward"),
    );
  if (/^(train|optimizer)[/_]learning_rate$/.test(tag))
    return t("learningRate");
  if (tag === "train/tokens_per_sec") return t("throughput");
  if (tag === "train/episodes") return t("episodes");
  return tag;
};
function options(el, entries, selected) {
  const signature = JSON.stringify(entries);
  if (el._options !== signature) {
    el.replaceChildren(
      ...entries.map(([key, label]) => new Option(label, key)),
    );
    el._options = signature;
  }
  el.value = selected;
}
let sample = offline || params.get("demo") === "1",
  paused = false,
  catalog = null,
  data = null,
  view,
  active,
  key,
  currentRun,
  selectedRun = null,
  baselines = [],
  span = 0,
  cursor = null,
  plots = [],
  viewSaved = true,
  errorText = "",
  request,
  pointRequest,
  pointTimer,
  loading = false,
  query,
  report,
  libraryLimit = 60,
  overlay = setting("overlay") !== "split",
  staleData = false;
const tags = () =>
  Object.keys(catalog.series).filter((tag) => catalog.series[tag].count);
const axis = (line) =>
  (line?.axis ?? catalog?.axis) === "训练轮次" ? t("epoch") : "Step";
const at = (step, line) => axis(line) + " " + stepText(step);
const rule = () => view?.rules.find((r) => r.tag === active?.primary);
const count = () => (data ? alerts(data, rule()) : []);
function save(patch) {
  view = normalizeView({ ...view, ...patch });
  cache.set(key, view);
  viewSaved = saveView(storage, catalog.root, catalog.selected, view);
}
function update(patch) {
  save(patch);
  cursor = null;
  void refresh();
}
function translate() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  for (const el of document.querySelectorAll("[data-t]"))
    el.textContent = t(el.dataset.t);
  set("lang", lang === "zh" ? "EN" : "中文");
  $("lang").lang = lang === "zh" ? "en" : "zh";
  for (const id of ["alerts", "export", "search", "group", "prompt"]) {
    const name = t(
      id === "export"
        ? "report"
        : id === "group"
          ? "library"
          : id === "prompt"
            ? "ask"
            : id,
    );
    $(id).setAttribute("aria-label", name);
    $(id).title = name;
  }
  $("search").placeholder = t("search");
  const entries = (id, keys, value) =>
    options(
      $(id),
      keys.map((k) => [k, t(k)]),
      value,
    );
  entries("scene", SCENES, view?.scene || "general");
  entries("group", ["all", ...GROUPS], $("group").value || "all");
  entries("direction", ["none", "min", "max"], active?.direction || "none");
  entries("overlay", ["merged", "split"], overlay ? "merged" : "split");
  entries("op", ["above", "below"], rule()?.op || "above");
  options(
    $("smooth"),
    [
      ["0", t("off")],
      ["0.6", "0.6"],
      ["0.9", "0.9"],
    ],
    view?.smooth || "0",
  );
}
async function get(route, signal) {
  const response = await fetch(route, {
    signal,
    cache: "no-store",
    redirect: "error",
  });
  if (!response.ok)
    throw Object.assign(new Error("Unavailable"), { status: response.status });
  return response.json();
}
function elapsed(seconds) {
  if (!Number.isFinite(seconds)) return "";
  const [k, n] =
    seconds < 60
      ? ["seconds", 1]
      : seconds < 3600
        ? ["minutes", 60]
        : seconds < 86400
          ? ["hours", 3600]
          : ["days", 86400];
  return Math.floor(seconds / n) + t(k);
}
function toolbar() {
  const usable = Boolean(data && !staleData);
  document.body.classList.toggle("live", !sample);
  set("source", sample ? t("demo") : t("readonly"));
  for (const id of ["adjust", "compare", "export", "alerts"])
    $(id).disabled = !usable;
  for (const id of ["refresh", "pause", "freshness"]) visible(id, !sample);
  press($("overview"), !baselines.length);
  press($("compare"), baselines.length);
  set("pause", t(paused ? "resume" : "pause"));
  const status =
    catalog?.age_seconds != null
      ? t("latestWrite") + " " + elapsed(catalog.age_seconds)
      : "";
  set("freshness", paused ? t("paused") : status);
  $("freshness").classList.toggle("old", catalog?.freshness === "stale");
  set("runstep", catalog?.latest_step != null ? at(catalog.latest_step) : "");
  const runs = (catalog?.runs || []).map((r) => [r.id, r.id]);
  options(
    $("run"),
    runs.length ? runs : [["", "TensorBoard"]],
    catalog?.selected || "",
  );
  $("run").title = catalog?.selected || "";
  $("run").disabled = !runs.length;
  set("foot", sample ? t("sampleFoot") : t("liveFoot"));
  set("switchSource", t(offline ? "openLogs" : sample ? "back" : "useSample"));
  const warning = errorText || (!viewSaved && !sample ? t("memory") : "");
  visible("status", !!warning);
  set("status", warning);
  visible("empty", !usable);
  visible("dashboard", usable);
  visible("try", !sample && !usable);
  if (!usable) {
    const blocked = staleData;
    set(
      "emptyTitle",
      t(
        blocked
          ? "unavailable"
          : !catalog
            ? "loading"
            : catalog.runs.length
              ? "noTags"
              : "waiting",
      ),
    );
    set(
      "emptyHelp",
      !catalog && !blocked
        ? ""
        : t(
            blocked
              ? "retry"
              : catalog.runs.length
                ? "noTagsHelp"
                : "emptyHelp",
          ),
    );
  }
  visible("badge", usable && count().length);
  set("badge", count().length);
}
function stopPoint() {
  pointRequest?.abort();
  clearTimeout(pointTimer);
}
async function refresh() {
  request?.abort();
  stopPoint();
  const control = (request = new AbortController()),
    signal = control.signal;
  const timeout = setTimeout(() => control.abort("timeout"), 25000);
  loading = true;
  try {
    const c = sample
      ? demoCatalog(selectedRun)
      : await get(
          "/api/catalog" +
            (selectedRun
              ? "?" + new URLSearchParams({ run: selectedRun })
              : ""),
          signal,
        );
    if (request !== control) return;
    const newKey = viewKey(c.root, c.selected);
    if (newKey !== key) {
      key = newKey;
      view = cache.get(key) ?? loadView(storage, c.root, c.selected);
      cursor = null;
      viewSaved = !!storage;
    }
    const values = Object.keys(c.series).filter((k) => c.series[k].count);
    const resolved = selection(view, values);
    const remaining = baselines.filter(
      (name) => c.runs.some((r) => r.id === name) && name !== c.selected,
    );
    const dropped = remaining.length !== baselines.length;
    baselines = remaining;
    const q = {
      run: c.selected,
      metric: resolved.primary,
      secondary: resolved.secondary,
      baselines,
      span,
    };
    const info = values.length
      ? sample
        ? demoFocus(q)
        : await get("/api/focus?" + focusQuery(q), signal)
      : null;
    if (request !== control) return;
    if (currentRun !== c.selected || active?.primary !== resolved.primary)
      cursor = null;
    catalog = c;
    selectedRun = currentRun = c.selected;
    data = info;
    active = resolved;
    query = q;
    staleData = false;
    errorText = dropped ? t("missingRun") : "";
    render();
  } catch (error) {
    if (request !== control) return;
    if (error.status === 404) {
      selectedRun = null;
      baselines = [];
      errorText = t("missingRun");
    } else errorText = t("unavailable");
    staleData = true;
    data = null;
    for (const dialog of document.querySelectorAll("dialog[open]"))
      dialog.close();
    toolbar();
    if (
      !error.status &&
      error.name !== "AbortError" &&
      error.message !== "Failed to fetch"
    )
      console.error(error);
  } finally {
    clearTimeout(timeout);
    if (request === control) loading = false;
  }
}
function colored(line, index) {
  const color = baselines.length
    ? index
    : describeMetric(line.tag).evaluation
      ? 1
      : 0;
  return {
    ...line,
    index,
    color,
    display: baselines.length ? line.run : labelFor(line.tag),
  };
}
function legend(id, lines) {
  $(id).replaceChildren(
    ...lines.map((line) => {
      const series = node("div", "series color" + line.color);
      const name = node("label", "", line.display);
      name.prepend(node("i"));
      series.title = line.run + " · " + line.tag;
      series.append(
        name,
        node("b", "", fmt(line.latest?.[1])),
        node(
          "small",
          "",
          line.latest
            ? at(line.latest[0], line)
            : t(line.missing ? "missing" : "noPoints"),
        ),
      );
      return series;
    }),
  );
}
function draw() {
  if (!data) return;
  const lines = data.lines.map(colored),
    first = lines[0];
  // Never overlay metrics on axes with different meanings.
  const together = canOverlay(data) && (overlay || baselines.length);
  const others = together ? [] : lines.slice(1);
  const main = together ? lines : lines.slice(0, 1);
  if (together && !baselines.length) main.sort((a, b) => a.color - b.color);
  const label = first.display;
  const fx = family(first.tag);
  const title = baselines.length
    ? first.tag
    : main.length === 1
      ? label
      : fx === "loss"
        ? t("lossPair")
        : fx.includes("reward")
          ? t("rewardPair")
          : first.tag;
  set("title", title);
  $("title").title = first.tag;
  const key = referenceKey(first.tag, active.direction);
  const mark = first[key]
    ? {
        point: first[key],
        label: t(key === "minimum" ? "low" : "high") + " " + fmt(first[key][1]),
        color: first.color,
      }
    : null;
  const panel = (host, hintId, legendId, group, marker) => {
    legend(legendId, group);
    set(hintId, t("hover"));
    const plot = drawChart($(host), {
      lines: group,
      alpha: Number(view.smooth),
      mark: marker,
      caption: group.map((l) => l.tag).join(" / "),
      t,
      onStep: inspect,
    });
    return {
      plot,
      hintId,
      group,
      lines: group,
      alpha: Number(view.smooth),
      mark: marker,
      caption: group.map((l) => l.tag).join(" / "),
    };
  };
  visible("other", others.length);
  plots = [panel("chart", "hint", "legend", main, mark)];
  visible("third", others.length > 1);
  if (others.length)
    plots.push(
      panel("otherChart", "otherHint", "otherLegend", [others[0]], null),
    );
  if (others.length > 1)
    plots.push(
      panel("thirdChart", "thirdHint", "thirdLegend", [others[1]], null),
    );
  const notes = [];
  if (others.length) notes.push(t("separate"));
  if (lines.some((l) => l.downsampled)) notes.push(t("sampled"));
  if (Number(view.smooth)) notes.push(t("smoothed"));
  set(
    "plotnote",
    notes.join(" · ") ||
      (main.length === 2 && !baselines.length ? t("unit") : t("raw")),
  );
  if (cursor != null) inspect(cursor);
}
function inspect(step) {
  if (!Number.isSafeInteger(step) || !data) return;
  cursor = step;
  stopPoint();
  const local = data.lines.map((line) =>
    line.points.find((p) => p[0] === step),
  );
  const needRaw = data.lines.some((line, i) => line.downsampled && !local[i]);
  const show = (rows) => {
    for (const { plot, group, hintId } of plots) {
      plot.move(step, rows);
      const items = group.map((line) => {
        const row = rows[line.index],
          value = row
            ? row[1] == null
              ? "NaN / ∞"
              : fmt(row[1], 6)
            : t("gap");
        const item = node("span", "", line.display + " ");
        item.append(node("b", "", value));
        return item;
      });
      $(hintId).replaceChildren(node("b", "", at(step, group[0])), ...items);
    }
  };
  if (!needRaw) {
    show(local);
    return;
  }
  const control = (pointRequest = new AbortController());
  for (const { hintId } of plots) set(hintId, at(step) + " …");
  pointTimer = setTimeout(async () => {
    try {
      const raw = await get(
        "/api/focus?" + focusQuery(query, step),
        control.signal,
      );
      if (!control.signal.aborted) show(raw.lines.map((line) => line.point));
    } catch {
      if (!control.signal.aborted)
        for (const { hintId } of plots) set(hintId, t("pointError"));
    }
  }, 70);
}
function readout() {
  const lines = data.lines.map(colored),
    first = lines[0],
    key = referenceKey(first.tag, active.direction);
  const low = key === "minimum",
    extreme = first[key],
    change = first[low ? "after_min" : "after_max"];
  const missingEval = !tags().some((tag) => describeMetric(tag).evaluation);
  const focusMissing =
    missingEval && Boolean(family(first.tag)) && !baselines.length;
  const summary = $("summary");
  summary.replaceChildren();
  const row = (label, value, color) => {
    const item = node("div", "srow color" + color);
    item.append(node("span", "", label), node("strong", "", value));
    summary.append(item);
  };
  const heading = (text) => summary.append(node("h3", "", text));
  $("big").classList.toggle("message", !extreme);
  set("kicker", first.display + " · " + t(low ? "low" : "high"));
  set(
    "big",
    extreme
      ? fmt(extreme[1])
      : t(first.missing ? "missing" : first.count ? "noValue" : "noPoints"),
  );
  set(
    "context",
    extreme
      ? at(extreme[0]) + "  /  " + first.count + " " + t("records")
      : first.tag,
  );
  visible("locate", extreme);
  if (extreme) {
    set("locate", t("locate") + " " + at(extreme[0]) + "  →");
    $("locate").onclick = () => {
      $("chart").focus({ preventScroll: true });
      $("step").value = extreme[0];
      inspect(extreme[0]);
      $("chart").scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  }
  const comparison = aligned(data, 0, baselines.length ? "first" : key);
  if (!extreme) {
    heading(first.tag);
    set("note", t(first.missing ? "missing" : "noValue"));
  } else if (focusMissing) {
    heading(t("missingEval"));
    summary.append(node("p", "", t("checkEval")));
    set("note", t("extremeOnly"));
  } else if (baselines.length) {
    heading(t("difference"));
    for (const [index, line] of lines.slice(1).entries()) {
      const pair = aligned(data, index, "first");
      row(
        line.run + (pair ? " · " + at(pair.end[0]) : ""),
        pair ? delta(pair.difference) : "—",
        line.color,
      );
    }
    set("note", t("exact"));
  } else if (comparison?.changes) {
    heading(at(comparison.start[0]) + "  →  " + stepText(comparison.end[0]));
    for (const line of [...lines].sort((a, b) => a.color - b.color))
      row(line.display, delta(comparison.changes[line.index]), line.color);
    set(
      "note",
      (change
        ? t(low ? "firstHigher" : "firstLower") + " " + at(change[0]) + " · "
        : "") + t("exact"),
    );
  } else {
    heading(t("change"));
    row(
      first.display,
      delta(subtract(first.latest?.[1], first.first?.[1])),
      first.color,
    );
    if (change) row(t(low ? "firstHigher" : "firstLower"), at(change[0]), 1);
    if (comparison) row(t("lastShared"), at(comparison.end[0]), 0);
    set(
      "note",
      lines[1] && compatible(first.tag, lines[1].tag) && !comparison
        ? t("noShared")
        : t("extremeOnly"),
    );
  }
}
function comparisons() {
  visible("comparisons", baselines.length);
  $("comparisons").replaceChildren();
  if (!baselines.length) return;
  $("comparisons").append(
    node("h3", "", t("comparison") + " · " + active.primary),
  );
  for (const [i, line] of data.lines.slice(1).entries()) {
    const pair = aligned(data, i, "first");
    const item = node("div", "pair");
    item.append(
      node("b", "", line.run),
      node(
        "span",
        "",
        pair
          ? t("lastShared") + " · " + at(pair.end[0])
          : t(
              line.missing
                ? "missing"
                : !data.pairs[i]
                  ? "axisMismatch"
                  : "noShared",
            ),
      ),
    );
    if (pair)
      item.append(
        node(
          "span",
          "",
          fmt(pair.end[1]) +
            " − " +
            fmt(pair.end[2]) +
            " = " +
            fmt(pair.difference),
        ),
      );
    $("comparisons").append(item);
  }
}
function cardAction(tag) {
  const partner = tags().find(
    (other) => tag !== other && compatible(tag, other),
  );
  update({ primary: tag, secondary: partner || tag });
}
function cards() {
  const entries = active.pins.map((tag, index) => {
    const series = Object.hasOwn(catalog.series, tag)
      ? catalog.series[tag]
      : null;
    const color = describeMetric(tag).evaluation
      ? 1
      : family(tag)
        ? 0
        : 2 + (index % 2);
    const card = node("button", "panel metric");
    card.title = tag;
    press(card, tag === active.primary);
    card.append(node("div", "name", labelFor(tag)));
    const value = node("div", "row");
    value.append(node("strong", "", fmt(series?.latest?.[1])));
    if (series) value.append(sparkline(series.points, color));
    card.append(
      value,
      node(
        "small",
        "",
        series?.latest ? tag + " · " + at(series.latest[0]) : t("missing"),
      ),
    );
    if (series?.latest_wall != null)
      card.append(
        node(
          "small",
          "age",
          elapsed(Math.max(0, catalog.generated_at - series.latest_wall)),
        ),
      );
    card.onclick = () => cardAction(tag);
    return card;
  });
  $("cards").replaceChildren(...entries);
  if (!entries.length) $("cards").append(node("small", "", t("noPins")));
}
function describeAlert(item) {
  const line = data.lines[item.index];
  return (
    (baselines.length ? line.run + " · " : "") +
    line.tag +
    " · " +
    (item.value != null ? fmt(item.value) + " " : "") +
    t(item.code) +
    (item.count ? " × " + item.count : "") +
    (item.limit != null ? " " + fmt(item.limit, 6) : "")
  );
}
function metadata() {
  const info = $("metadata");
  info.replaceChildren();
  const field = (name, value) =>
    info.append(node("p", "", name + "  ·  " + value));
  field(
    t("library"),
    tags().length +
      " · " +
      t("eval") +
      " " +
      tags().filter((tag) => describeMetric(tag).evaluation).length,
  );
  if (!sample) field(t("root"), catalog.root);
  if (catalog.target) field(t("target"), catalog.target);
  if (catalog.latest_wall != null)
    field(
      t("latestWrite"),
      new Date(catalog.latest_wall * 1000).toLocaleString(),
    );
  for (const [name, value] of Object.entries(catalog.config || {}))
    field(name, value);
  for (const line of data.lines) {
    field(
      line.run + " · " + line.tag,
      [
        line.count + " " + t("records"),
        t("low") + " " + fmt(line.minimum?.[1]),
        t("high") + " " + fmt(line.best?.[1]),
        t("latest") + " " + fmt(line.latest?.[1]),
        t("prev") + " " + fmt(line.previous_finite?.[1]),
      ].join(" · "),
    );
  }
  const warnings = count().map(describeAlert);
  if (catalog.warnings?.length) warnings.push(t("config"));
  if (!tags().some((tag) => describeMetric(tag).evaluation))
    warnings.push(t("noEval"));
  visible("warnings", warnings.length);
  $("warnings").replaceChildren(
    ...warnings.map((message) => node("p", "", message)),
  );
}
function render() {
  toolbar();
  if (!data) return;
  const recent = $("range").lastElementChild;
  recent.value = view.recentSteps;
  recent.textContent =
    view.recentSteps === 4000
      ? t("recent")
      : t("windowStart") + stepText(view.recentSteps) + t("windowEnd");
  for (const button of $("range").children)
    press(button, Number(button.value) === span);
  draw();
  readout();
  comparisons();
  cards();
  metadata();
  if ($("settings").open) renderSettings();
  if ($("alertDialog").open) renderAlerts(false);
}
function renderLibrary() {
  const pinned = active.pins;
  set("libraryTitle", t("library") + " · " + pinned.length + "/" + MAX_PINS);
  const list = filterMetrics(
    new Set([...tags(), ...pinned]),
    $("search").value,
    $("group").value,
  );
  const focus = document.activeElement;
  const rows = list.slice(0, libraryLimit).map((tag) => {
    const item = node("div", "item");
    const tagName = node("span", "", tag);
    const series = Object.hasOwn(catalog.series, tag)
      ? catalog.series[tag]
      : null;
    tagName.append(
      node(
        "small",
        "",
        series?.latest
          ? [
              fmt(series.latest[1], 6),
              at(series.latest[0]),
              series.count + " " + t("records"),
              t("low") + " " + fmt(series.minimum?.[1]),
              t("high") + " " + fmt(series.best?.[1]),
            ].join(" · ")
          : t("missing"),
      ),
    );
    item.append(tagName);
    const button = (id, on, handler, disabled = false) => {
      const b = node("button", "", t(id));
      b.dataset.action = tag + "/" + id;
      b.setAttribute("aria-label", t(id) + " · " + tag);
      press(b, on);
      b.onclick = handler;
      b.disabled = disabled;
      item.append(b);
    };
    button("primary", active.primary === tag, () =>
      update({ primary: tag, secondary: null }),
    );
    button(
      "secondary",
      active.secondary === tag,
      () => update({ secondary: tag }),
      active.primary === tag || baselines.length > 0,
    );
    const pinnedNow = pinned.includes(tag);
    button(
      pinnedNow ? "pinned" : "pin",
      pinnedNow,
      () =>
        update({
          pins: pinnedNow ? pinned.filter((n) => n !== tag) : [...pinned, tag],
        }),
      !pinnedNow && pinned.length >= MAX_PINS,
    );
    return item;
  });
  $("library").replaceChildren(...rows);
  if (!rows.length) $("library").append(node("p", "", t("noMatches")));
  if (focus?.dataset.action) {
    for (const b of $("library").querySelectorAll("button")) {
      if (
        b.dataset.action.replace(/\/pinned$/, "/pin") ===
        focus.dataset.action.replace(/\/pinned$/, "/pin")
      )
        b.focus({ preventScroll: true });
    }
  }
  visible("more", list.length > libraryLimit);
}
function renderSettings() {
  $("windowSize").value = view.recentSteps;
  $("scene").value = view.scene;
  $("smooth").value = view.smooth;
  $("direction").value = active.direction;
  $("overlay").value = overlay ? "merged" : "split";
  const found = tags();
  const all = [
    ...new Set([active.primary, active.secondary, ...found].filter(Boolean)),
  ].map((tag) => [
    tag,
    tag + (found.includes(tag) ? "" : " · " + t("missing")),
  ]);
  options($("primary"), all, active.primary);
  options(
    $("secondary"),
    [["", t("off")], ...all.filter(([k]) => k !== active.primary)],
    active.secondary || "",
  );
  $("secondary").disabled = Boolean(baselines.length);
  renderLibrary();
}
function openCompare() {
  const entries = catalog.runs.filter((r) => r.id !== catalog.selected);
  set("base", catalog.selected);
  options(
    $("compareTag"),
    tags().map((k) => [k, k]),
    Object.hasOwn(catalog.series, active.primary) ? active.primary : tags()[0],
  );
  const controls = entries.map((r) => {
    const label = node("label"),
      input = node("input");
    input.type = "checkbox";
    input.value = r.id;
    input.checked = baselines.includes(r.id);
    input.onchange = sync;
    label.append(input, node("span", "", r.id));
    return label;
  });
  $("runList").replaceChildren(...controls);
  function sync() {
    const boxes = [...$("runList").querySelectorAll("input")];
    const selected = boxes.filter((b) => b.checked);
    for (const box of boxes)
      box.disabled = selected.length >= 2 && !box.checked;
    $("applyCompare").disabled = !selected.length;
    set(
      "compareNote",
      !entries.length ? t("singleRun") : selected.length + " / 2",
    );
  }
  sync();
  $("compareDialog").showModal();
}
function exitCompare() {
  baselines = [];
  cursor = null;
  $("compareDialog").close();
  void refresh();
}
function renderAlerts(init = true) {
  const items = count().map((item) => node("p", "", describeAlert(item)));
  $("events").replaceChildren(
    ...(items.length ? items : [node("p", "calm", t("calm"))]),
  );
  const saved = rule();
  set(
    "ruleName",
    active.primary +
      " · " +
      (saved ? t(saved.op) + " " + saved.limit : t("disabled")),
  );
  if (init) {
    $("limit").value = saved?.limit ?? "";
    $("op").value = saved?.op || "above";
    $("clearRule").disabled = !saved;
  }
}
function changeRule(newRule) {
  const rules = view.rules.filter((r) => r.tag !== active.primary);
  if (newRule) rules.push(newRule);
  save({ rules });
  render();
  renderAlerts();
}
function showReport() {
  report = evidence(data, {
    sample,
    rule: rule(),
    generatedAt: new Date(catalog.generated_at * 1000).toISOString(),
  });
  set("reportText", markdown(report, lang));
  const args = {
    action: "analyze",
    run: query.run,
    metric: query.metric,
    windowSteps: span || 0,
  };
  const requests = baselines.length
    ? baselines.map((baseline) => ({ ...args, baseline }))
    : !query.secondary
      ? [args]
      : compatible(query.metric, query.secondary)
        ? [{ ...args, secondary: query.secondary }]
        : [args, { ...args, metric: query.secondary }];
  const queryNames = requests.map((r) => JSON.stringify(r)).join("\n");
  $("prompt").value = sample
    ? t("sampleAsk")
    : lang === "zh"
      ? `请调用 training_lens 的 analyze，按以下数据选择运行和指标。对照运行请逐个比较。说明极值后的首次变化，并给出相同步数的记录。缺少数据时请明确指出。${queryNames}`
      : `Use training_lens analyze for this selection. Compare baselines one at a time. Explain the first change after the extreme and cite shared steps. Identify missing data. ${queryNames}`;
  visible("reportNotice", false);
  $("reportDialog").showModal();
}
async function exportFile(type) {
  if (type === "png") {
    $("png").disabled = true;
    try {
      const title = $("title").textContent;
      const summary = [
        $("kicker").textContent,
        $("big").textContent,
        $("context").textContent,
      ].join("   ·   ");
      const note = [$("plotnote").textContent, $("foot").textContent]
        .filter(Boolean)
        .join("   ·   ");
      const blob = await png({
        groups: plots,
        report,
        title,
        summary,
        note,
        t,
      });
      download(blob, report, type);
      set("reportNotice", t("savedImage"));
    } catch {
      set("reportNotice", t("exportFailed"));
    } finally {
      $("png").disabled = false;
      visible("reportNotice", true);
    }
    return;
  }
  const md = type === "md";
  const contents = md
    ? markdown(report, lang)
    : JSON.stringify(report, null, 2);
  download(
    new Blob([contents], {
      type: md ? "text/markdown;charset=utf-8" : "application/json",
    }),
    report,
    type,
  );
}
function switchSource() {
  if (offline) {
    $("helpDialog").showModal();
    return;
  }
  sample = !sample;
  paused = false;
  span = 0;
  selectedRun = null;
  currentRun = null;
  key = null;
  cursor = null;
  data = null;
  catalog = null;
  baselines = [];
  staleData = false;
  errorText = "";
  toolbar();
  void refresh();
}
for (const button of document.querySelectorAll(".close"))
  button.onclick = () => button.closest("dialog").close();
for (const button of $("range").children)
  button.onclick = () => {
    span = Number(button.value);
    cursor = null;
    void refresh();
  };
$("try").onclick = $("switchSource").onclick = switchSource;
$("lang").onclick = () => {
  lang = lang === "zh" ? "en" : "zh";
  setting("lang", lang);
  translate();
  render();
};
$("seek").onsubmit = (e) => {
  e.preventDefault();
  inspect($("step").valueAsNumber);
};
$("run").onchange = () => {
  selectedRun = $("run").value;
  span = 0;
  cursor = null;
  baselines = [];
  void refresh();
};
$("pause").onclick = () => {
  paused = !paused;
  toolbar();
  if (!paused) void refresh();
};
$("refresh").onclick = () => void refresh();
$("adjust").onclick = () => {
  renderSettings();
  $("settings").showModal();
};
$("windowForm").onsubmit = (event) => {
  event.preventDefault();
  span = $("windowSize").valueAsNumber;
  $("settings").close();
  update({ recentSteps: span });
};
$("scene").onchange = () => {
  const scene = $("scene").value;
  update(
    scene === "custom"
      ? {
          scene,
          primary: active.primary,
          secondary: active.secondary || active.primary,
          pins: active.pins,
        }
      : { scene, primary: null, secondary: null, pins: null },
  );
};
$("primary").onchange = () =>
  update({ primary: $("primary").value, secondary: null });
$("secondary").onchange = () =>
  update({ secondary: $("secondary").value || active.primary });
$("direction").onchange = () =>
  update({
    objectives: { ...view.objectives, [active.primary]: $("direction").value },
  });
$("smooth").onchange = () => update({ smooth: $("smooth").value });
$("overlay").onchange = () => {
  overlay = $("overlay").value === "merged";
  setting("overlay", $("overlay").value);
  draw();
};
$("reset").onclick = () => {
  span = 0;
  overlay = true;
  setting("overlay", "merged");
  update({ ...normalizeView({}), rules: view.rules });
};
$("search").oninput = $("group").onchange = () => {
  libraryLimit = 60;
  renderLibrary();
};
$("more").onclick = () => {
  libraryLimit += 60;
  renderLibrary();
};
$("overview").onclick = $("clearCompare").onclick = exitCompare;
$("compare").onclick = openCompare;
$("applyCompare").onclick = () => {
  baselines = [...$("runList").querySelectorAll("input:checked")].map(
    (el) => el.value,
  );
  $("compareDialog").close();
  update({ primary: $("compareTag").value, secondary: null });
};
$("alerts").onclick = () => {
  renderAlerts();
  $("alertDialog").showModal();
};
$("rules").onsubmit = (e) => {
  e.preventDefault();
  const limit = $("limit").valueAsNumber;
  if (Number.isFinite(limit))
    changeRule({ tag: active.primary, op: $("op").value, limit });
};
$("clearRule").onclick = () => changeRule(null);
$("export").onclick = showReport;
$("prompt").onclick = () => $("prompt").select();
for (const id of ["md", "json", "png"]) $(id).onclick = () => exportFile(id);
let resizing;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizing);
  resizing = requestAnimationFrame(draw);
});
translate();
toolbar();
void refresh();
setInterval(() => {
  if (
    !paused &&
    !sample &&
    !loading &&
    !document.hidden &&
    !document.querySelector("dialog[open]")
  )
    void refresh();
}, 5000);
