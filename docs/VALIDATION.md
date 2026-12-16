# Validation and development

## Training Lens 0.3.0

Local verification on Windows used Node 24.24.0, Python 3.11.9, TensorBoard 2.21.0 and PyYAML 6.0.3. Tests generate synthetic events. They never launch a trainer.

### Reproduce the checks

Use Python 3.10+ with `requirements.txt` installed. Set `TRAINING_LENS_TEST_PYTHON` to the interpreter so Node also exercises the real child process, environment check and tool analysis. Without it, optional integration cases are skipped.

```sh
npm ci --ignore-scripts
npm run demo
npm run check
npm test
python -m unittest discover -s tests -p 'test_*.py' -v
npm audit --audit-level=moderate
npm pack
```

`npm run demo` builds the DSH client and `artifacts/Training-Lens-demo.html` from the same web source. `npm run build` updates only `dist/client.js`. Check the generated client into source control with the source edits. CI checks that a fresh build leaves that file unchanged and retains the existing Windows, Ubuntu and macOS check names.

### Exercise an installed DSH CLI

Use Node compatible with the installed DSH version. From a source checkout, after building a local tarball, run the following command. Replace both paths. The first argument is the actual installed `@deepseek-ai/dsh/lib/bin.js` file.

```sh
npm run test:host -- /absolute/path/to/dsh/lib/bin.js /absolute/path/to/dsh-training-lens-0.3.0.tgz
```

The script creates a temporary DSH home and a synthetic workspace, points the model adapter at a loopback fixture, disables DSH product telemetry and uses the real Headless profile. Plugin installation can resolve dependencies from the npm registry. No real model credential is needed. Use only a trusted CLI and tarball.

The fixture requests `check`, `start`, `runs`, `metrics`, a two-metric analysis, a two-run analysis and `stop`. It checks the actual tool responses returned through DSH. The long fixture has 9,001 steps. Over the last 5,000 axis units it has a validation minimum at 4,321, a first higher record at 4,322, an invalid last validation result at 9,000, and a last valid shared step of 8,999. The comparison fixture has two runs ending at step 200. The returned evidence omits the root directory and full time series.

### Local checks covered

- The 0.3.0-rc.2 development SDK and separate 0.2.2-rc.5 and 0.2.1-rc.2 SDK installations exercised the Node suite, including real Cordis and Typert gateway contracts. Profile settings, activity mode, explicit stop, port conflicts, process disposal, invalid actions and local data minimization are covered.
- Python tests cover live appends, duplicate steps, TF2 scalar summaries, missing samples, exact raw joins and lookup after decimation, extreme plateaus, non-finite gaps, different axes, bounded caches, configuration filtering and the loopback route allowlist.
- A tarball was installed into an isolated official DSH Web 0.3.0-rc.2 profile. The sidebar, sandboxed demo, environment check, embedded loopback page, comparison of two generated TensorBoard runs and stop control were exercised without a model login.
- The browser was checked in Chinese and English at desktop, embedded and narrow widths. Keyboard step movement, arbitrary original-step lookup, the five examples, independent scales, a 5,000-step custom window, threshold activation and clearing, and Markdown, JSON and PNG downloads were exercised. The standalone HTML was served unmodified for local browser testing. The embedded demo uses the same compiled document with network access disabled.
- `python scripts/generate-demo.py demo-logs --long-run` generates two basic runs plus the long test fixture for manual inspection. The destination must be new. `python python/server.py --logdir /absolute/path/to/demo-logs` prints a loopback URL.

### Upgrade rehearsals

On Windows, the DSH 0.2.2-rc.1 and 0.3.0-rc.2 plugin managers listed 0.3.0 as a compatible replacement for a registry install of 0.1.0. A loopback test registry supplied the candidate package. A version check left the old version in place. An explicit update retained the enabled state and profile patch and requested a restart with hot reload disabled. A fresh process loaded the new plugin using the previous settings, analyzed 201 shared sample steps and stopped.

A 0.1.0 local tarball did not qualify for registry version checks. Installing by package name in the same isolated Web profile switched it to registry updates. These tests covered the package manager and the plugin in isolated profiles. They did not exercise a live public rollout or the Electron desktop interface.

### Limits

This is local evidence. The model SSE responses in the Headless test are scripted. They verify actual tool plumbing, not answer quality from a live model. No Electron desktop profile, future stable DSH 0.3.0 host, remote SSH forwarding, hosted CI, public listing update or production training job is certified here. Browser testing used local HTTP and the DSH sandbox, without direct file-scheme automation.

## Previous 0.1.0 checks

The earlier development cycle exercised a local tarball with DSH 0.2.1-rc.2, Cordis registration, browser views, five Node checks and ten Python checks. Those results applied to the earlier lifecycle dashboard and do not imply coverage of the new features on that host.