# Quality metrics dashboard

[Test reports](../docs/TEST_REPORTS.md) · [Plan and milestones](../docs/plans/archive/quality-dashboard/quality-dashboard-plan.md) · [R67](../docs/REVIEW.md#r67)

QD01–QD05 provide a Python 3.10+ stdlib collector, reviewed scope profiles, durable CI history and a standalone HTML dashboard. No backend/frontend dependency changes or running services are needed. CI collection and durable history now use the separate [Quality Dashboard workflow](CI.md). Default-branch scores persist on `quality-history`; [QD05 completion evidence](VERIFICATION.md) records hosted bundle and real history verification. Local imports are still supported separately.

## Collect existing reports

Create a context JSON file from the source workflow’s verified metadata. `commit` is the **tested checkout commit**, which may be a PR merge commit; `ref` identifies that PR separately from main. The following is an illustrative shape; replace its run/commit/time with the actual source, and select the profile matching that report’s scope, tool and suite:

```json
{
  "repository": "ravs788/todo-solution",
  "ref": "refs/heads/main",
  "environment": "ubuntu-24.04",
  "run": {
    "id": "12345",
    "workflow": "merge-tests.yml",
    "attempt": 1,
    "startedAt": "2026-12-10T12:00:00Z",
    "commit": "0000000000000000000000000000000000000000",
    "conclusion": "success"
  }
}
```

From the repository root, with your actual report and context paths:

```bash
python3 -B sh-scripts/quality_metrics.py collect --profile backend-coverage-v1 --context context.json --report path/to/coverage.cobertura.xml --output artifacts/quality-dashboard/backend-coverage.json
python3 -B sh-scripts/quality_metrics.py collect --profile frontend-coverage-v2 --context context.json --report path/to/coverage-summary.json --output artifacts/quality-dashboard/frontend-coverage.json
python3 -B sh-scripts/quality_metrics.py collect --profile backend-mutation-v1 --context context.json --report path/to/mutation-report.json --mutation-summary path/to/summary.json --output artifacts/quality-dashboard/backend-mutation.json
python3 -B sh-scripts/quality_metrics.py collect --profile frontend-mutation-v2 --context context.json --report path/to/mutation-report.json --mutation-summary path/to/summary.json --output artifacts/quality-dashboard/frontend-mutation.json
```

Use separate context files when reports come from different runs or environments. Mutation imports reconcile source summary digest, counts, clean tree, layer, tool, tested commit and workflow run ID; the report must include a known killed mutant. For coverage, context and tool/profile selection are caller-supplied claims: verify them against the originating workflow before importing. This local importer does not authenticate GitHub data or establish artifact trust for a privileged publisher. Exact runtime details remain in the originating workflow/mutation summary; QD03 will export those with CI identity.

Pass **one exact report file**. Do not add percentages or blindly combine overlapping Cobertura outputs. The verified native artifact contains two byte-identical copies; select one verified copy. Different/overlapping reports need an explicit aggregation decision. Counts drive percentages; rounded source percentages are not authoritative. Zero denominators become unavailable, while malformed counts, DTD/entity XML, unsupported schemas, oversized files and incomplete mutation reports fail with a nonzero exit status.

C# hand-authored line and branch coverage and all four full-suite Jest coverage metrics have an advisory target above 80%. The bounded TodoService and frontend history mutation profiles have an advisory target above 90%. Assembly-wide C# coverage and completion-guard-only mutation remain visible as reference series. The latest attempt determines target status, even when the card retains an older eligible score. The dashboard evaluates each scope independently using the original counts. [Quality target review](../docs/REVIEW.md#r82)

The C# hand-authored profile uses the full native suite and omits only ASP.NET Core's generated OpenAPI XML comment file. The Optional Mutation Tests workflow produces this report. To collect it locally:

```bash
mkdir -p "$PWD/artifacts/quality-dashboard"
coverage_dir="$(mktemp -d "$PWD/artifacts/quality-dashboard/hand-authored.XXXXXX")"
(cd todo-backend && dotnet test TodoBackend.slnx --configuration Release \
  --results-directory "$coverage_dir" --collect:"XPlat Code Coverage" --settings coverage.hand-authored.runsettings)
python3 -B sh-scripts/quality_metrics.py collect --profile backend-coverage-hand-authored-v1 --context context.json --report path/to/coverage.cobertura.xml --output artifacts/quality-dashboard/backend-hand-authored.json
```

Use the Cobertura report under `$coverage_dir` and give it its own context. The dashboard labels it **Hand-authored coverage**. Continue importing the full assembly result under `backend-coverage-v1`.

To record a gap, omit report paths and use `--status unavailable --reason "Source report missing"`. Other supported gap statuses are `failed`, `cancelled`, `skipped` and `invalid`. This preserves a source run in the five-run window without inventing a score. The context’s workflow conclusion and the metric’s validity are separate: a valid layer can be retained when a different layer fails.

## Merge and inspect history

```bash
python3 -B sh-scripts/quality_metrics.py merge artifacts/quality-dashboard/backend-coverage.json artifacts/quality-dashboard/frontend-coverage.json artifacts/quality-dashboard/backend-mutation.json artifacts/quality-dashboard/frontend-mutation.json --output artifacts/quality-dashboard/history.json
python3 -B sh-scripts/quality_metrics.py summary artifacts/quality-dashboard/history.json
```

For later runs include your existing history as another input to `merge`. Inputs are read before atomic output replacement; one local writer at a time is supported. This is not the serialized concurrent CI publisher promised by QD03. JSON uses `schemaVersion: 1`; unknown versions fail rather than silently resetting history. Records contain series/run identity, counts, score or null, reason and report digest; mutation records retain source fingerprints and individual mutant statuses. No source code is copied into history.

Replaying identical exports is idempotent. Conflicting records for the same series/run/attempt are rejected. Completed rerun attempts stay in history, with only the highest attempt authoritative in summary statistics. An unavailable latest attempt never falls back to an earlier score for that run. Last-five results include gaps; extrema consider all authoritative valid records, including older runs outside the window. The latest eligible score and delta are explicitly distinct from the latest attempt’s status.

Series include repository, branch/PR, environment, layer, metric, profile, suite and tool/version. Per-run commit/source fingerprints do not split trends. Create a new immutable profile/version in [profiles.json](profiles.json) when scope/test-selection/mutator/coverage inclusion semantics or tool versions change. Do not import the early one-case native pilot under the 21-case profile. JSON schema validation is implemented by the stdlib collector, with no additional schema package.

## Render and view the dashboard

For fresh CI results, authenticate GitHub CLI once (`gh auth login`), then sync and view:

```bash
bash sh-scripts/sync_quality_dashboard.sh
bash sh-scripts/run_quality_dashboard.sh
```

```bat
bat-scripts\sync_quality_dashboard.bat
bat-scripts\run_quality_dashboard.bat
```

Sync reads existing source reports and the durable history without rerunning tests or writing the remote branch. It infers this GitHub repository from `origin`; `--repository owner/repo` overrides it. An authorized maintainer can explicitly append verified source runs with `--persist`; ordinary viewing needs read access only. The viewer prefers `artifacts/quality-dashboard/ci/history.json` and falls back to earlier local imports. [CI collection and permissions](CI.md) describe the trust boundary.

Or use the paired viewer launchers on data already synced/imported:

```bash
bash sh-scripts/run_quality_dashboard.sh
```

```bat
bat-scripts\run_quality_dashboard.bat
```

Open the printed localhost URL (default `http://127.0.0.1:8765/`) and leave the terminal open. Ctrl+C stops it. Add `--port 8766` or `--history "path/to/history.json"` as needed. The viewer can start with empty history and collect new local results. It reads saved CI history and falls back to earlier manual imports. See [all Bash/Windows mappings](../docs/SCRIPTS.md).

To generate just the standalone HTML without starting a server:

```bash
python3 -B sh-scripts/quality_dashboard.py artifacts/quality-dashboard/history.json
```

Open `artifacts/quality-dashboard/index.html` in your browser. The renderer bundles local CSS/JavaScript into a single offline HTML file without CDN, build dependencies, external fonts or network data requests. You can also serve just the generated directory on a free loopback port:

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory artifacts/quality-dashboard
```

Then open `http://127.0.0.1:8765/`; stop this owned process when done. Changing history requires regenerating HTML. Keep the history JSON for future imports; the HTML is a snapshot and does not update automatically.

Each series has its own latest eligible score, percentage-point change, historical min/max with run links, five-run chart/table, counts, scope and source provenance. Main is selected when present; otherwise the report explicitly shows an available branch/PR. Filters keep metric, repository, branch/PR, scope profile and environment separate. Failed/missing attempts stay as chart gaps and rows, and charts do not connect across gaps. If the newest attempt is invalid, its badge/reason remains visible beside the dated previous eligible score. Empty histories and no-match filters display an empty state. Dark/light themes share layout/typography, use pastel colors and support keyboard controls. The HTML has a hash-based content policy and escapes imported text; links are constructed only to validated GitHub repository run attempts. Raw artifact URLs/expiry checks and automatic CI publication remain QD03–QD05 work.

The page opens with an **At a glance** summary for non-specialist readers: one health verdict and four headline figures (unit and integration tests, end-to-end tests, line coverage, mutation score). Each figure combines backend and frontend counts and names its sources and latest run date. It uses CI results from one branch (the selected branch, else `main`, else the most recently run CI branch). Only for measures with no CI result on that branch does it fall back to the most recent local selection, labelled as such because it may cover only part of a suite. CI results from other branches and PRs, and older local selections, never change the summary. The verdict lists measures with failing or flaky tests, a lower score than the previous run, or no result in the latest run. A layer that was deliberately not run (`skipped`) is noted neutrally rather than counted as unhealthy, unless it has never produced a result. Repeated names are counted rather than listed twice. The summary is not affected by filters.

Detailed results are grouped by kind of measurement: **Unit and integration tests**, **Playwright** (primary API/UI projects, then device projects), **Code coverage** and **Mutation testing**. Inside each section, rows separate Backend · C# from Frontend · Jest, and CI and local cards for the same metric sit next to each other. Short rows share a line on a four-column grid, resized to the cards a filter leaves visible (two columns on medium screens, one on narrow screens), so card edges line up. Each card shows its branch and environment under the title (local selections that differ only by scope are told apart in **Scope and provenance**), then its score, change, execution counts, trend and latest eligible run; the run-history table with historical min/max, and the scope and provenance, are collapsed under **Run history** and **Scope and provenance**. Stale snapshots (older than eight days) and expired source artifacts are flagged on the card itself. Section links under the filters jump to each section and show how many cards match the current filters; filters hide rows, sections and links with no matching results.

## Automatic updates after local runs

Start `bash sh-scripts/run_quality_dashboard.sh` (Windows: `bat-scripts\run_quality_dashboard.bat`) and leave the terminal and dashboard tab open. A visible tab refreshes within about two seconds of a completed local report or a change to the dashboard HTML template, CSS, browser JavaScript, or Python renderer (`sh-scripts/quality_dashboard.py`). The refresh preserves filters and theme. If a renderer edit fails, the previous page stays visible and the viewer retries on the next poll. Run the live viewer from a trusted checkout because it executes saved renderer code with the viewer’s local permissions. Changes to the viewer server itself (`sh-scripts/serve_quality_dashboard.py`) or its imported helpers require a restart. The viewer also reads updated CI snapshots automatically and requests a read-only GitHub sync every five minutes (requires authenticated `gh`). No tests are rerun and no Git pushes occur. Offline/auth failures retain saved history. Use `--ci-sync-seconds 0` to disable GitHub polling or `--no-local` to omit local capture; a custom `--history` disables remote sync.

| Local runner | Automatic capture |
| --- | --- |
| Bash/batch frontend runner | Local Jest config adds a completion reporter; count-only events persist even if the viewer is closed. |
| VS Code Jest | Shared `.vscode/settings.json` selects the same local config. |
| Bash/batch Playwright runner | Local-only reporter records API/UI projects and viewport selections separately. |
| VS Code Playwright | Workspace `playwright.env` supplies the reporter to the pinned 1.55.1 test server, including selected tests. |
| Bash/batch C# runner | Unique TRX reports are retained and imported when the viewer polls or next opens. |
| VS Code C# Dev Kit | Workspace `dotnet.unitTests.runSettingsPath` enables TRX logging through `todo-backend/local.runsettings`. |
| Bash/batch mutation runners | Completion capture records validated scores or a failed-run gap without changing the runner's exit status. |

Reload VS Code after updating workspace settings; if Node 24 is not inherited, fully quit and use `bash sh-scripts/open_vscode.sh`. Explorer integration is configured against the installed extensions; CLI/report-hook checks do not certify every extension/debug-run path. Direct commands that override reporters/settings can bypass capture. For direct Jest runs, select `--config jest.local.config.cjs`; direct Playwright commands need `PW_TEST_REPORTER=./quality-reporter.ts` from `tests-e2e`; direct .NET runs need a TRX logger or the local runsettings. Discovery-only runs are not test runs. A process/configuration crash before reporting initializes may leave no completion record.

Local results use `local/todo-solution`, `refs/local/...` and local environment/selection identities. They are never merged into CI series or uploaded to `quality-history`. Partial selections are labelled as selections, not full regression. C# TRX cannot prove the tested Git revision; it is explicitly unknown rather than assigned the current checkout. Local mutation source identity comes from its completion summary. Local Jest coverage measures **instrumented files returned by the selected tests**; it is not whole-source coverage. Native coverage is imported only when attached to that exact TRX. A run without coverage does not reuse earlier coverage. Failed assertions retain real pass/fail percentages; interrupted/setup failures have no eligible percentage.

Count-only events and immutable records persist under ignored `artifacts/quality-dashboard/local/`; report titles, stdout, error payloads and credentials are not copied into history. Existing completed local TRX files may be imported on first launch, but overwritten/deleted past reports cannot be reconstructed. Raw reports retain their original locations/retention. Each viewer serves its own generated directory, so simultaneous views do not overwrite each other. Downloaded/offline HTML remains a static snapshot without network polling.


## Verify tooling

The user-authorized focused parser/history checks run with:

```bash
python3 -B -m unittest discover -s sh-scripts/tests -p 'test_quality_*.py'
```

Synthetic regression fixtures exercise historical calculations; real imports are kept separately under ignored artifacts. They must never be published as authentic historical runs. Generate browser fixtures separately from genuine history:

```bash
python3 -B quality-dashboard/tests/build_ui_fixtures.py
```

With the generated directory served locally as above, use your installed Playwright CLI (inspect its `--help` and existing sessions first; `playwright-cli` below means that installed executable):

```bash
playwright-cli -s=quality-dashboard-check open http://127.0.0.1:8765/ui-fixtures/history.html --headed --browser chrome
playwright-cli -s=quality-dashboard-check run-code --filename quality-dashboard/tests/dashboard.check.cjs
playwright-cli -s=quality-dashboard-check close
```

Close only the owned session and preserve unrelated browsers. The fixtures are deliberately synthetic and labelled by environment/ref; never merge them into genuine CI history. Checks cover older extrema outside the five-run window, authoritative gaps/reruns, broken chart segments, filters/default-ref/no-match states, theme persistence and table consistency, mobile overflow, keyboard toggling, escaping and empty history. Real report reconciliation is a separate collector check. Playwright CLI blocks file URLs in this environment, so headed verification uses a temporary loopback server; no application service needs restarting.


## Download the CI dashboard

After merge, open an Actions **Quality Dashboard** run, download **quality-dashboard**, unzip it and open `index.html`. Its job summary links the data-branch commit and describes source run IDs; `collection.json` retains machine-readable provenance. The report is offline HTML, not a hosted website or a claim of live updating. PR previews show default-branch results read-only, rather than attributing them to PR changes. Only completed default-branch source workflows persist; missing optional layers remain gaps.

Artifact expiry labels are based on recorded source retention, not a live availability probe; manually deleted artifacts can disappear earlier. Expired artifacts link back through the source run while numerical history stays intact. Snapshot age is calculated when generating the report; snapshots older than eight days are labelled stale, without changing their scores. Runtime versions are shown when exported by the source; unknown historical coverage runtime details remain explicit. Re-sync to refresh history and regenerate labels. Playwright API/UI pass-rate cards are implemented. Backend xUnit/Jest execution cards and Allure integration remain separate R67 work.


## Playwright execution results

The dashboard also shows separate **Playwright API pass rate** and **Playwright UI pass rate** cards. These use the existing `csharp-preview-results-api` / `csharp-preview-results-ui` JSON reports from full default-branch regression. They include passed, failed, skipped, flaky, retry attempts and duration, plus historical min/max, five recent runs and raw report/run links. The UI card covers the primary `ui` project; mobile/tablet/desktop projects are not summed into it. PR smoke selections remain separate and are not mixed with regression history.

Pass rate is **passed / (passed + failed) × 100** using one final outcome per test. Retried passes count once and remain labelled flaky. Expected failures are shown separately and excluded from that denominator. Interrupted or not-executed cases make the pass rate unavailable, with counts retained, so a partial run cannot appear perfectly successful. All-skipped/empty runs have no percentage. Global/setup errors or inconsistent reports become explicit invalid gaps. Failure/flaky badges describe the latest test result even when the metric report itself is structurally valid.

The pinned [Playwright outcome](https://playwright.dev/docs/api/class-testcase#test-case-outcome) can differ from its last attempt status; for example a failed-then-skipped retry can be flaky. The collector reconciles the reporter outcome/statistics and separately classifies the final attempt. Durations come from the Playwright report, not overall CI job time. Compact history contains counts/provenance only; test titles, error payloads, stdout and attachments remain in the source artifact, subject to its expiry.

Use the existing sync/view launchers to refresh; no test rerun is needed. Older retained coverage/mutation values are reused when adding these new series, including after those older raw artifacts expire.


## Highlighted metric changes

Each card compares its latest valid score with the previous compatible valid run: **↑ Increased** uses soft sage, **↓ Decreased** uses soft peach, and the indicator shows the percentage-point change and previous → current score. Text/arrows accompany color in both themes. Unchanged scores stay neutral; changed sample/result counts are called out even when the percentage stays the same. Changed execution counters and displayed durations show their previous values. Very small score changes are labelled `<0.01 pp` rather than rounded to a false zero.

First observations are labelled as a new baseline. Missing/invalid latest attempts stay neutral and explain that the earlier score is retained, so an old improvement is not highlighted as new. Comparisons respect scope/ref boundaries and authoritative rerun attempts, including previous eligible observations outside the five displayed rows. Highlights persist until a later comparable result; they are not a transient animation or proof that the proposed R82 quality targets have been met.
