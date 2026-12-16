import React, { useEffect, useRef, useState } from "react";
import { TYPERT_REMOTE } from "./wire.js";

const h = React.createElement;
const demoDocument = __LENS_DEMO__;
const copy = {
  title: ["训练视窗", "Training Lens"],
  welcome: [
    "训练 loss 还在降，验证 loss 呢？",
    "Training loss is falling. Is validation loss following?",
  ],
  example: ["看示例", "Try the demo"],
  myLogs: ["打开我的日志", "Open my logs"],
  sampleNote: [
    "无需训练环境，可直接查看合成数据、对比实验和导出报告。",
    "No training environment needed. Explore synthetic curves, compare runs and export a report.",
  ],
  check: ["检查环境", "Check environment"],
  checking: [
    "检查 Python、TensorBoard 和事件目录…",
    "Checking Python, TensorBoard and event files…",
  ],
  pythonMissing: [
    "未找到 Python，请填入训练环境解释器的绝对路径。",
    "Python was not found. Use the absolute path to your training interpreter.",
  ],
  pythonFailed: [
    "无法运行 Python。请确认解释器路径和版本。",
    "Cannot run Python. Verify the path and version.",
  ],
  timeout: [
    "检查超时，请确认解释器和目录可访问。",
    "Check timed out. Verify access to Python and the directory.",
  ],
  lowVersion: ["需 Python 3.10 或更高版本。", "Use Python 3.10 or newer."],
  tbMissing: [
    "TensorBoard 导入失败，请选择已安装 TensorBoard 的 Python。",
    "Cannot import TensorBoard. Select a Python environment with TensorBoard.",
  ],
  unset: ["请填写日志目录。", "Enter the log directory."],
  missing: [
    "目录还不存在。可选择检测写入时启动。",
    "Directory not found. Activity mode can wait for it.",
  ],
  file: [
    "请选择目录，不能直接填事件文件。",
    "Select a directory instead of an event file.",
  ],
  unreadable: [
    "无法读取目录或事件文件，请检查权限。",
    "Directory or event file unreadable. Check access.",
  ],
  empty: [
    "未发现事件文件，启动后会等待写入。",
    "No event files found. The dashboard can wait for writes.",
  ],
  events: [
    "个事件文件，标量将在启动后读取。",
    "event files found. Scalars will be read on startup.",
  ],
  limited: ["仅检查了部分目录。", "Directory scan was limited."],
  back: ["返回看板", "Back to dashboard"],
  close: ["关闭面板", "Close panel"],
  connection: ["连接与启动设置", "Connection and startup settings"],
  intro: [
    "选好日志目录后，一键启动和查看，不用记端口。",
    "Choose your log directory, then start and view without remembering a port.",
  ],
  logdir: [
    "TensorBoard 日志目录（绝对路径）",
    "TensorBoard log directory (absolute path)",
  ],
  python: ["Python 解释器绝对路径", "Absolute Python interpreter path"],
  pythonHint: [
    "请输入训练环境中可信的 Python 可执行文件完整路径。确认并保存后才能检查或启动。",
    "Enter the full path to a trusted Python executable. Confirm and save it before checking or starting.",
  ],
  confirmTitle: ["使用这个 Python 解释器？", "Use this Python interpreter?"],
  previous: ["当前解释器", "Current interpreter"],
  proposed: ["将使用的解释器", "New interpreter"],
  confirmNote: [
    "保存后，环境检查和看板会在 DSH 主机上运行此文件。请核对完整路径，只使用你信任的环境。",
    "Checks and the dashboard will run this file on the DSH host. Review the full path and use only an environment you trust.",
  ],
  immediate: [
    "保存后将立即启动看板。",
    "Saving will start the dashboard immediately.",
  ],
  confirm: ["确认并保存", "Confirm and save"],
  cancel: ["取消", "Cancel"],
  mode: ["自动启动", "Automatic startup"],
  manual: ["手动启动", "Manual"],
  startup: ["随 DSH 启动", "When DSH starts"],
  activity: ["检测到日志写入时启动", "When TensorBoard logs change"],
  activityHint: [
    "每 5 秒检查指定目录。检测的是日志写入，不代表训练进程健康。目录可以稍后由训练器创建。",
    "Checks the selected directory every 5 seconds. Log writes do not certify trainer health. Your trainer may create the directory later.",
  ],
  save: ["保存设置", "Save settings"],
  saved: ["设置已保存", "Settings saved"],
  start: ["启动并查看", "Start and view"],
  stop: ["停止监控", "Stop dashboard"],
  open: ["在新标签页打开", "Open in new tab"],
  loading: ["处理中…", "Working…"],
  running: ["监控运行中", "Dashboard running"],
  stopped: ["监控未启动", "Dashboard stopped"],
  watching: ["等待日志写入", "Waiting for log writes"],
  unreachable: ["监控暂时无法连接", "Dashboard is unreachable"],
  pause: [
    "本次会话的自动启动已暂停；保存设置可恢复。",
    "Automatic startup is paused for this session; save settings to resume.",
  ],
  persist: [
    "当前宿主没有提供保存位置，设置仅在本次会话生效。",
    "This host has no settings location; changes last for this session only.",
  ],
  training: [
    "停止只关闭监控，不影响训练。端口由插件自动选择。",
    "Stopping closes only the dashboard. The plugin chooses an available port.",
  ],
  remote: [
    "DSH 运行在远程主机：请先转发下方地址的端口，再在本机浏览器打开。",
    "DSH is on a remote host: forward the port below before opening it in your browser.",
  ],
  error: ["操作失败", "Operation failed"],
  preview: ["训练监控", "Training dashboard"],
};
const dictionaries = Object.fromEntries(
  ["zh", "en"].map((lang, i) => [
    lang,
    Object.fromEntries(
      Object.entries(copy).map(([key, values]) => [key, values[i]]),
    ),
  ]),
);
const buttonStyle = {
  padding: "8px 12px",
  borderRadius: 8,
  border: "1px solid #7f8b9b55",
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
  font: "inherit",
};
const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 10px",
  borderRadius: 8,
  border: "1px solid #7f8b9b66",
  background: "transparent",
  color: "inherit",
  font: "inherit",
};
const defaults = { python: "", logdir: "", port: 0, startMode: "manual" };

export function dashboardUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" &&
      url.hostname === "127.0.0.1" &&
      url.port &&
      !url.username &&
      !url.password
      ? url.origin
      : null;
  } catch {
    return null;
  }
}

function PythonConfirmation({ pending, t, confirm, cancel, accent }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const { previous, settings } = pending;
  const pathStyle = {
    display: "block",
    padding: 10,
    marginTop: 5,
    borderRadius: 8,
    background: "#789a9a1f",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    direction: "ltr",
    unicodeBidi: "isolate",
  };
  return h(
    "dialog",
    {
      ref: dialog,
      "aria-label": t("confirmTitle"),
      onCancel: (event) => {
        event.preventDefault();
        cancel();
      },
      onKeyDown: (event) => event.stopPropagation(),
      style: {
        maxWidth: "min(490px, 84vw)",
        padding: 22,
        borderRadius: 16,
        boxSizing: "border-box",
        color: "inherit",
        background: "var(--bg-primary, Canvas)",
        border: "1px solid #7f8b9b66",
        boxShadow: "0 15px 60px #0005",
        lineHeight: 1.55,
      },
    },
    h("h3", { style: { marginTop: 0 } }, t("confirmTitle")),
    previous &&
      h("p", null, t("previous"), h("code", { style: pathStyle }, previous)),
    h(
      "p",
      null,
      t("proposed"),
      h("code", { style: pathStyle }, settings.python),
    ),
    h("p", null, t("confirmNote")),
    settings.startMode !== "manual" &&
      h(
        "p",
        null,
        t(settings.startMode === "startup" ? "immediate" : "activityHint"),
      ),
    h(
      "div",
      {
        style: {
          display: "flex",
          gap: 10,
          justifyContent: "flex-end",
          flexWrap: "wrap",
        },
      },
      h(
        "button",
        { type: "button", style: buttonStyle, onClick: cancel },
        t("cancel"),
      ),
      h(
        "button",
        { type: "button", style: accent, onClick: confirm },
        t("confirm"),
      ),
    ),
  );
}

export function LensPanel({ t, api, close }) {
  const [data, setData] = useState(null),
    [settings, setSettings] = useState(defaults);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState("home"),
    [checks, setChecks] = useState(null),
    [checking, setChecking] = useState(false);
  const [pending, setPending] = useState(null);
  const needsPython =
    !settings.python.trim() || settings.python.trim() !== data?.settings.python;
  const [expanded, setExpanded] = useState(false);
  const sample = page === "example";
  const live = useRef(true),
    busyRef = useRef(false),
    loaded = useRef(false),
    closeButton = useRef(null);
  useEffect(() => {
    live.current = true;
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    async function poll() {
      if (busyRef.current) return;
      try {
        const value = await api("status");
        if (!live.current || busyRef.current) return;
        setData(value);
        if (!loaded.current) {
          loaded.current = true;
          setSettings(value.settings);
        }
      } catch (err) {
        if (live.current) setError(err.message);
      }
    }
    void poll();
    const timer = setInterval(poll, 5000);
    return () => {
      live.current = false;
      clearInterval(timer);
      previousFocus?.focus?.();
    };
  }, [api]);
  async function act(action) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let result;
      if (action === "save" && needsPython) {
        const proposal = await api("preparePython", settings);
        if (live.current) setPending(proposal);
        return;
      }
      if (action === "confirmPython") {
        setPending(null);
        result = await api("confirmPython", undefined, pending.ticket);
      } else if (
        action === "check" ||
        action === "start" ||
        (action === "save" && settings.startMode === "startup" && !active)
      ) {
        setChecking(true);
        const report = await api("check", { ...settings, startMode: "manual" });
        if (!live.current) return;
        setChecks(report);
        setChecking(false);
        if (action === "check" || !report.ready) return;
      }
      if (action === "save" || action === "start")
        result = await api("save", settings);
      if (action !== "save" && action !== "confirmPython")
        result = await api(action);
      if (live.current) {
        setData(result);
        if (result.state === "running") {
          setPage("home");
          setChecks(null);
          setExpanded(false);
        }
        setSettings(result.settings);
        if (action === "save" || action === "confirmPython")
          setNotice(t("saved"));
      }
    } catch (err) {
      if (live.current) setError(err.message);
    } finally {
      busyRef.current = false;
      if (live.current) {
        setBusy(false);
        setChecking(false);
      }
    }
  }
  const active = data && data.state !== "stopped",
    url = dashboardUrl(data?.url);
  const local = api.isLocal();
  const label =
    data?.state === "running"
      ? "running"
      : data?.state === "unreachable"
        ? "unreachable"
        : data?.watching
          ? "watching"
          : "stopped";
  const field = (key, text, control) =>
    h(
      "label",
      { style: { display: "grid", gap: 5 } },
      h("span", null, t(text)),
      control ||
        h("input", {
          "aria-label": t(text),
          value: settings[key],
          disabled: busy || active,
          style: inputStyle,
          onChange: (event) => {
            setChecks(null);
            setSettings((old) => ({ ...old, [key]: event.target.value }));
          },
        }),
    );
  const welcome =
    !active &&
    !sample &&
    page === "home" &&
    !settings.logdir &&
    !data?.watching;
  const inline = Boolean(url && local && data?.state === "running");
  const compact = inline && !expanded;
  const frame = {
    width: "100%",
    boxSizing: "border-box",
    height: "min(calc(92vh - 116px), 820px)",
    minHeight: 320,
    border: "1px solid #7f8b9b55",
    borderRadius: 12,
    display: "block",
    background: "#f4f7f5",
  };
  const controlBar = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 9,
  };
  const accent = {
    ...buttonStyle,
    background: "#007967",
    color: "white",
    fontWeight: 600,
  };
  const report =
    checks &&
    h(
      "div",
      {
        role: checks.ready ? "status" : "alert",
        style: {
          margin: "12px 0",
          padding: "11px 14px",
          borderRadius: 10,
          background: checks.ready ? "#2e996513" : "#d779131a",
          lineHeight: 1.75,
        },
      },
      checks.error
        ? t(checks.error)
        : h(
            React.Fragment,
            null,
            h(
              "div",
              null,
              "Python ",
              checks.python,
              " · ",
              checks.supported ? "✓" : t("lowVersion"),
            ),
            h(
              "div",
              null,
              checks.tensorboard
                ? "TensorBoard " + checks.tensorboard + " · ✓"
                : t("tbMissing"),
            ),
            h(
              "div",
              null,
              checks.events ? checks.events + " " : "",
              t(checks.directory),
              checks.limited ? " " + t("limited") : "",
            ),
          ),
    );
  const stopButton = h(
    "button",
    {
      style: buttonStyle,
      title: t("training"),
      disabled: busy || !data || (!active && !data?.watching),
      onClick: () => act("stop"),
    },
    t("stop"),
  );
  const openButton =
    url &&
    local &&
    h(
      "a",
      {
        style: buttonStyle,
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
      },
      t("open"),
    );
  const demoButton = h(
    "button",
    { style: buttonStyle, disabled: busy, onClick: () => setPage("example") },
    t("example"),
  );
  return h(
    "div",
    {
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "#0007",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        placeItems: "center",
        padding: 16,
      },
      onClick: (event) => {
        if (event.target === event.currentTarget) close();
      },
    },
    h(
      "section",
      {
        role: "dialog",
        "aria-modal": true,
        "aria-label": t("title"),
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
          if (event.key === "Tab") {
            const controls = [
              ...event.currentTarget.querySelectorAll(
                "button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],iframe",
              ),
            ];
            const first = controls[0],
              last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }
        },
        style: {
          width: welcome ? "min(530px,100%)" : "min(1240px, 100%)",
          maxHeight: "92vh",
          minWidth: 0,
          overflow: "auto",
          boxSizing: "border-box",
          borderRadius: 16,
          padding: "clamp(12px,2vw,20px)",
          background: "var(--bg-primary, Canvas)",
          color: "var(--text-primary, CanvasText)",
          boxShadow: "0 18px 70px #0006",
          fontSize: 14,
        },
      },
      pending &&
        h(PythonConfirmation, {
          pending,
          t,
          accent,
          confirm: () => act("confirmPython"),
          cancel: () => {
            setPending(null);
            void api("cancelPython", undefined, pending.ticket).catch(() => {});
          },
        }),
      h(
        "header",
        {
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          },
        },
        h(
          "div",
          { style: controlBar },
          h("img", { src: __LENS_ICON__, width: 28, height: 28, alt: "" }),
          h("h2", { style: { margin: 0, fontSize: 18 } }, t("title")),
          sample
            ? h(
                "button",
                { style: accent, onClick: () => setPage("logs") },
                t(active ? "back" : "myLogs"),
              )
            : !welcome && demoButton,
          inline &&
            !sample &&
            h(
              "button",
              {
                style: buttonStyle,
                "aria-expanded": expanded,
                onClick: () => setExpanded((v) => !v),
              },
              t("connection"),
            ),
          compact && !sample && openButton,
          compact && !sample && stopButton,
          compact &&
            !sample &&
            h(
              "span",
              {
                role: "status",
                style: { color: "var(--text-secondary,inherit)", fontSize: 13 },
              },
              busy ? t("loading") : t(label),
            ),
        ),
        h(
          "button",
          {
            ref: closeButton,
            style: { ...buttonStyle, flexShrink: 0 },
            onClick: close,
          },
          t("close"),
        ),
      ),
      sample
        ? h("iframe", {
            key: "demo",
            title: t("example"),
            sandbox: "allow-scripts allow-downloads allow-forms",
            srcDoc:
              t("title") === "Training Lens"
                ? demoDocument.replace('lang="zh-CN"', 'lang="en"')
                : demoDocument,
            style: { ...frame, marginTop: 12 },
          })
        : welcome
          ? h(
              "div",
              { style: { padding: "22px 4px 8px" } },
              h(
                "h2",
                { style: { margin: "0 0 8px", fontSize: 22 } },
                t("welcome"),
              ),
              h(
                "p",
                { style: { opacity: 0.78, lineHeight: 1.6, marginBottom: 22 } },
                t("sampleNote"),
              ),
              h(
                "div",
                { style: controlBar },
                demoButton,
                h(
                  "button",
                  { style: accent, onClick: () => setPage("logs") },
                  t("myLogs"),
                ),
              ),
              error && h("p", { role: "alert" }, error),
            )
          : h(
              React.Fragment,
              null,
              !compact &&
                h(
                  React.Fragment,
                  null,
                  !active && h("p", null, t("intro")),
                  h(
                    "details",
                    { open: !active || expanded, style: { margin: "12px 0" } },
                    h(
                      "summary",
                      { style: { cursor: "pointer", marginBottom: 12 } },
                      t("connection"),
                    ),
                    h(
                      "div",
                      {
                        style: {
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                          gap: 12,
                        },
                      },
                      field("logdir", "logdir"),
                      field("python", "python"),
                      field(
                        "startMode",
                        "mode",
                        h(
                          "select",
                          {
                            style: inputStyle,
                            value: settings.startMode,
                            disabled: busy,
                            "aria-label": t("mode"),
                            onChange: (event) =>
                              setSettings((old) => ({
                                ...old,
                                startMode: event.target.value,
                              })),
                          },
                          ...["manual", "startup", "activity"].map((mode) =>
                            h("option", { key: mode, value: mode }, t(mode)),
                          ),
                        ),
                      ),
                    ),
                  ),
                  !active &&
                    needsPython &&
                    h("p", { role: "status" }, t("pythonHint")),
                  report,
                  !active &&
                    settings.startMode === "activity" &&
                    h("p", null, t("activityHint")),
                  h(
                    "div",
                    {
                      style: {
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: 10,
                        marginTop: 16,
                      },
                    },
                    !active &&
                      h(
                        "button",
                        {
                          style: buttonStyle,
                          disabled: busy || !data || needsPython,
                          onClick: () => act("check"),
                        },
                        t("check"),
                      ),
                    h(
                      "button",
                      {
                        style: buttonStyle,
                        disabled: busy || !data || !settings.python.trim(),
                        onClick: () => act("save"),
                      },
                      t("save"),
                    ),
                    !active &&
                      h(
                        "button",
                        {
                          style: accent,
                          disabled: busy || !data || active || needsPython,
                          onClick: () => act("start"),
                        },
                        t("start"),
                      ),
                    stopButton,
                    openButton,
                    h(
                      "span",
                      { role: "status" },
                      checking ? t("checking") : busy ? t("loading") : t(label),
                    ),
                  ),
                ),
              (error || data?.error) &&
                h(
                  "p",
                  {
                    role: "alert",
                    style: { color: "#cf493b", overflowWrap: "anywhere" },
                  },
                  error || data.error,
                ),
              !compact && notice && h("p", { role: "status" }, notice),
              !compact &&
                data?.autoPaused &&
                settings.startMode !== "manual" &&
                h("p", null, t("pause")),
              !compact &&
                data &&
                !data.persistent &&
                h("p", null, t("persist")),
              !compact && h("p", { style: { opacity: 0.75 } }, t("training")),
              url &&
                !local &&
                h("p", null, t("remote"), " ", h("code", null, url)),
              url &&
                local &&
                data?.state === "running" &&
                h("iframe", {
                  key: url,
                  src: `${url}/?embedded=1&lang=${t("title") === "Training Lens" ? "en" : "zh"}`,
                  title: t("preview"),
                  style: { ...frame, marginTop: 12 },
                }),
            ),
    ),
  );
}

export const inject = ["slots", "locale", "remote"];
export async function apply(ctx) {
  ctx.effect(() => ctx.locale.register("trainingLens", dictionaries));
  const unmount = await ctx.remote.$mount(TYPERT_REMOTE);
  ctx.effect(() => unmount);
  ctx.inject(["remote.trainingLens"], (scope) => {
    let opened = false;
    const listeners = new Set();
    const open = () => {
      opened = true;
      for (const listener of listeners) listener(opened);
    };
    const close = () => {
      opened = false;
      for (const listener of listeners) listener(opened);
    };
    const api = async (action, settings, ticket) => {
      const response = await scope.remote.trainingLens.control(
        JSON.stringify({ action, settings, ticket }),
      );
      if (!response.ok) throw response.error;
      const result = JSON.parse(response.value);
      if (!result.ok) throw new Error(result.message);
      return result.value;
    };
    api.isLocal = () => scope.remote.$host?.isLoopback === true;
    const Button = ({ t, subject }) => {
      if (subject && subject.pkg?.name !== "dsh-training-lens") return null;
      return h(
        "button",
        {
          type: "button",
          style: buttonStyle,
          onClick: open,
          "aria-label": t("title"),
        },
        h("img", {
          src: __LENS_ICON__,
          width: 18,
          height: 18,
          alt: "",
          style: { verticalAlign: "middle", marginRight: 6 },
        }),
        t("title"),
      );
    };
    const Overlay = ({ t }) => {
      const [visible, setVisible] = useState(opened);
      useEffect(() => {
        listeners.add(setVisible);
        return () => listeners.delete(setVisible);
      }, []);
      return visible ? h(LensPanel, { t, api, close }) : null;
    };
    for (const slot of ["sidebar.footer.action", "plugins.detail.actions"]) {
      scope.slots.inject(slot, () =>
        scope.slots.register(
          {
            name: slot,
            id: "training-lens",
            locale: "trainingLens",
            order: 60,
          },
          Button,
        ),
      );
    }
    scope.slots.inject("shell.overlay", () =>
      scope.slots.register(
        { name: "shell.overlay", id: "training-lens", locale: "trainingLens" },
        Overlay,
      ),
    );
  });
}
