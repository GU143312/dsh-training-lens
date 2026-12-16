# Training Lens · 训练视窗

[简体中文](README.zh-CN.md) · [Community listing](https://dshopen.org/zh/plugins/dsh-training-lens/) · [Changelog](CHANGELOG.md)

Compare training and validation curves **inside DeepSeek Harness (DSH)**. Point the dashboard at existing TensorBoard events. It reads recorded scalars locally, with no changes to your training code or separate TensorBoard web server.

![Training loss fell. Did validation loss? Synthetic curves on independent scales.](docs/cover.en.png)

**Upgrading from 0.1.0 or 0.3.0?** Stop the old dashboard and keep a copy of your Python and log directory settings. In the same DSH profile, refresh **Plugins → Installed**, open **Training Lens**, check versions, and confirm **Update to 0.3.1**. Restart if prompted and check the installed version. If you used a GitHub tarball, a Git tag or a local folder, switch to the npm package below.

**New in 0.3.1** · [Review your interpreter setting](#configuration) if you used a bare command such as `python`.

## See it in 30 seconds

Open **Training Lens → Try the demo** from the DSH sidebar or plugin details. The five synthetic examples work without Python or a training directory.

1. In `SFT · run-03`, jump to step 8,000. Validation loss reached 0.318. The first higher observation was at step 8,500.
2. At step 11,500 validation loss was 0.584. Training loss fell by 0.090 over those same steps. Move to step 12,000 and check which metric actually has a record.
3. Choose **Compare** and add `SFT · run-02`. Try the reinforcement learning, training-only or NaN examples to see how the dashboard treats missing observations.

A single increase is insufficient evidence of overfitting. An extreme says nothing about whether a checkpoint was saved.

## Install or update

**Desktop** — Add `dsh-training-lens` by package name in Plugins, or search Discover if you have the [community index](https://dshopen.org/index.json) enabled. Check that the offered version is 0.3.1. The standalone npm CLI cannot manage the desktop app's `desktop` profile.

**DSH Web** — Run this command in the same profile as before. Restart `dsh web` and refresh the page. For other CLI profiles, replace `web` with the profile name.

```sh
dsh plugin --profile web add dsh-training-lens@0.3.1
```

[npm versions](https://www.npmjs.com/package/dsh-training-lens?activeTab=versions) · [GitHub downloads and release notes](https://github.com/GU143312/dsh-training-lens/releases)

DSH versions with registry update support can offer updates to installations made by package name. You choose when to install. If no update appears, check the installation source, host compatibility and registry availability. Older hosts may need an upgrade. If the desktop app blocks duplicate installations, confirm the new version is available and back up your settings before removing the old copy and adding the npm package. Download standalone HTML and ZIP files again to update them.

### Build from source

The plugin requires Node 22+ and the host's own supported runtime. DSH 0.3.0-rc.2 requires Node `^24.22.3 || >=26.13.1`. We tested Node 24.24.0. Plugin and host versions are independent. The declared DSH host range is `>=0.2.1-rc.2 <0.3.0`. From the source root, run the following commands.

```sh
npm ci --ignore-scripts
npm run demo
npm pack
```

Open `artifacts/Training-Lens-demo.html` for a self-contained demo. You can also replace the package spec in the Web command with the absolute path to the local tarball. Local file installs do not receive npm version checks.

## Connect TensorBoard

1. Find a directory containing `events.out.tfevents.*`. To compare runs select their common parent. Training text, CSV files and checkpoints alone do not contain TensorBoard scalar events.
2. Choose **Open my logs**. Enter the log directory and an absolute path to a trusted Python 3.10+ executable with TensorBoard on the DSH host, e.g. `/opt/train/.venv/bin/python` or `D:\train\.venv\Scripts\python.exe`. Select **Save settings**, verify the path and choose **Confirm and save**. Stop an active dashboard before switching. Startup mode launches the dashboard upon confirmation.
3. **Check environment** checks the Python version, imports TensorBoard and checks directory access and event files. The directory scan inspects at most 10,000 entries and 16 levels. Finding files does not guarantee that scalar values have been written. **Start and view** checks before starting. An empty directory can receive future writes.
4. If needed, use `python -m pip install -r requirements.txt` with the chosen interpreter. The plugin never installs Python dependencies.

Standalone use from a source checkout is also supported.

```sh
python python/server.py --check --logdir /absolute/path/to/runs
python python/server.py --logdir /absolute/path/to/runs --port 6008
```

## Read the dashboard

| Question | How to check |
| --- | --- |
| Where did the metric change? | Choose a primary metric under **View**. Set a recent window, for example 5,000 steps. Locate the extreme, use arrow keys to move among drawn records or enter a step to inspect original values. |
| Are the curves comparable? | Common loss, reward and accuracy tags are paired by name. Confirm units and definitions. Use separate charts for different scales. |
| Which run was higher at the same step? | Compare one tag in up to three runs. Every difference uses the last finite shared step with that baseline. The sign is current minus baseline. |
| What should I monitor? | Use general, RL, fine-tuning, performance or custom presets. Search, filter and pin up to six metrics. Manual choices survive refreshes. Automatic choices can adopt late evaluation tags. |
| Is anything missing? | In-page alerts flag stale logs, absent records, non-finite values or incompatible axes. Set a strictly above/below threshold for the primary metric's latest value. There are no background notifications or automatic training actions. |
| Can I share the results? | Export Markdown, JSON or a high-resolution PNG. The report covers the selected range. Check run names and tags before sharing. |

[See a PNG exported from the synthetic example](docs/preview.png)

## Conversation tool

> Use training_lens to check and open my TensorBoard logs in [absolute directory] using the configured interpreter.

> List the runs and tags. For [run], compare validation/loss with train/loss over the last 5,000 steps. When was the first higher validation value after the minimum? Cite the observed steps and any missing data.

> Compare validation/loss for [run] and [baseline] at their shared steps. Then stop the dashboard.

| `training_lens` action | Inputs and behavior |
| --- | --- |
| `check` | Uses the saved interpreter and an optional `logdir`. No dashboard or installation. |
| `start` | Use saved settings or supply `logdir` and optional `port`. Returns the local URL. |
| `status`, `stop` | Inspect or stop only this plugin's dashboard. |
| `runs` | List observed run IDs by descending latest event-file modification time. |
| `metrics` | List tags for `run`. Specify the run explicitly when several exist. Lists return up to 25 items and accept the returned `nextOffset` as `offset`. |
| `analyze` | Use `run`, optional `metric` and `windowSteps`. The default selects a recorded primary metric and, when recognized, its training/evaluation counterpart. With an explicit metric, add a comparable `secondary` tag or one other run ID as `baseline`. Use separate calls for both questions. |

Listing and analysis require the plugin's own running dashboard. Points are `[step, value]`. Shared points are `[step, primary, other]`. A zero-length request window means all observations. A positive window starts N axis units before the latest selected metric in the current run, inclusive of both endpoints. The baseline uses the same bounds. A missing comparison or observation is returned as `null`.

**Privacy.** The dashboard reads the selected log tree locally. The offline demo has no network access. Conversation prompts and tool results may go to your configured model provider. Analyses contain run names, tags and aggregate values. They omit raw series, absolute root paths and training configuration. Paths you type in chat are still part of the conversation. Use the dashboard alone for on-device review.

## Configuration

Only the DSH owner can use the launcher settings. The conversation tool cannot select a Python executable. Existing valid absolute paths are retained. After upgrading from a bare command like `python`, `python3` or `py`, set an absolute path once. Checks and automatic starts stay paused until then. The log directory and other preferences are preserved.

Optional defaults in the profile's `cordis.patch.yml` are shown below.

```yaml
- id: training-lens
  config:
    python: /absolute/path/to/venv/bin/python
    logdir: /absolute/path/to/runs
    port: 0
    staleSeconds: 120
    startupTimeoutMs: 60000
    startMode: manual
```

- `manual` starts on demand. `startup` starts on save and on plugin load. `activity` checks the selected directory every five seconds, including writes within the initial 15-second window. A future directory is allowed in activity mode.
- Stop pauses automatic startup for this session. Saving settings re-arms it. Each plugin instance owns one monitor. Stop it before changing the interpreter, directory or port. Plugin disposal also closes the owned monitor.
- Saved launcher settings live in the DSH profile's `training-lens.settings.json` and override initial configuration. View preferences, thresholds and pins are stored in the browser per origin, root and run. Changing the port changes the origin. Blocked storage falls back to page memory.
- Port `0` selects a free loopback port. An occupied port fails without terminating its owner. Only loopback hosts are accepted. The dashboard has no separate authentication. For remote DSH use your own SSH or editor port forwarding. Avoid exposing it publicly.

## Interpretation and limits

- The visible page refreshes about every five seconds unless paused or a dialog is open. Freshness uses scalar wall times. Training process health, success and checkpoint availability are unknown.
- Standard scalar events and TF2 scalar-plugin tensors are supported. Ordinary step values follow the writer. Recognized MCTS conventions may show epoch progress from numeric `training_epochs` metadata.
- Duplicate steps keep the newest event after TensorBoard's restart handling. NaN and infinite values are gaps. Comparisons use exact finite shared steps without interpolation. The first higher record after a minimum starts at the earliest minimum in the range, skips ties and stops at a non-finite value.
- Charts retain up to 1,600 representative samples including endpoints, extrema and gap markers. EMA affects the displayed path only. Statistics and direct step lookup use original deduplicated events.
- Up to four readers and eight range summaries are cached. Large event files, especially mixed media, may use substantial memory. Select a focused log directory. Discovery skips hidden, checkpoint and common cache folders.

See [validation and development](docs/VALIDATION.md) for test commands and known limits. [MIT license](LICENSE).
