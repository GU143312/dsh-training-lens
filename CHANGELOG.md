# Changelog

## 0.3.1

- Restrict checks and dashboard launches to the Python interpreter saved in the DSH profile. Remove the interpreter parameter from the conversation tool.
- Require an absolute path and explicit confirmation in the owner launcher when setting or changing Python. Cancelled, expired, replaced and used confirmations cannot apply changes.
- Keep valid saved absolute paths and log settings. If you used a command such as `python`, enter its absolute path before checking or starting. The offline demo still requires no Python.

## 0.3.0

This release includes the launcher work from the 0.2 development cycle. Users of 0.1.0 can upgrade directly to 0.3.0.

- Open Training Lens from the DSH sidebar or plugin details. Explore five offline examples before connecting a log directory.
- Check the Python interpreter, TensorBoard and event files before starting. Save settings per profile and start manually, on launch or on log activity.
- View training and validation curves together, or split metrics with different units. Locate extremes, inspect original steps and see the next change after an extreme.
- Compare the same tag across up to three runs. Statistics use the original samples. Differences use exact shared steps with finite values and matching axes.
- Pick a scenario, search metrics and pin up to six cards. Page alerts flag missing or non-finite data, stale logs and user-defined thresholds.
- Export Markdown, JSON or PNG. Ask `training_lens` to `check`, list `runs` or `metrics`, and `analyze` a range. Analysis results omit raw series, the absolute log root and training configuration.
- Update the development SDK to DSH 0.3.0-rc.2. Add a local Headless test that uses scripted model responses.

For upgrade instructions, see the [English](README.md#install-or-update) or [Chinese](README.zh-CN.md#安装与更新) guide. Tarball users can switch to the npm package name to receive version checks.

## 0.1.0

- Installable DSH bundle with a `training_lens` tool for start, status and stop.
- Chinese / English dashboard, selectable scalar metrics and explicit improvement direction.
- Raw and smoothed curves, per-metric steps, missing-value gaps and expandable diagnostics.
- Existing TensorBoard event files remain read only; no trainer changes or automatic dependency installation.
- Automatic loopback port selection, readiness verification and owned-process cleanup on plugin disposal or parent exit.
