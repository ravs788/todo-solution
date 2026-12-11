# Test reports

[Documentation index](README.md)

Start with the [Quality Dashboard](../quality-dashboard/README.md#render-and-view-the-dashboard) for trends, source run links and the latest scores. For diagnostics, use the original reports below. The seven-day CI artifacts can expire while compact score history remains available.

## GitHub Actions

Open the same source run for all reports from one test sequence. Choose [PR Smoke Suite](../.github/workflows/pr-tests.yml), [Merge Regression Suite](../.github/workflows/merge-tests.yml), or [Optional Mutation Tests](../.github/workflows/mutation-tests.yml). The dashboard's downloadable bundle is in the separate [Quality Dashboard workflow](../.github/workflows/quality-dashboard.yml).

| Report | CI artifact | Local output |
| --- | --- | --- |
| C# execution | `csharp-test-results` | TRX under `todo-backend/test-results/` |
| Jest execution | `frontend-test-results` | `todo-frontend/test-results/junit.xml` |
| Playwright API and UI | `csharp-preview-results-api` and `csharp-preview-results-ui` | JSON/JUnit under `tests-e2e/test-results/csharp/` and HTML under `tests-e2e/pw-html-report/csharp/` |
| C# coverage | `code-coverage-backend` | Cobertura under `todo-backend/test-results/` when requested |
| Jest coverage | `code-coverage-frontend` | JSON and HTML under `todo-frontend/coverage/` when requested |
| Backend and frontend mutation | `mutation-backend-<attempt>` and `mutation-frontend-<attempt>` | Stryker HTML, JSON and logs under `artifacts/mutation/` |
| Preflight and report guards | The corresponding Actions job log | Terminal output from the owning runner |
| Dashboard and retained metrics | `quality-dashboard` | [Local dashboard viewer](../quality-dashboard/README.md#render-and-view-the-dashboard) |

To download the artifacts for one run, substitute its GitHub Actions ID for `RUN_ID` and run from the repository checkout:

```bash
gh run download RUN_ID --dir artifacts/reports/RUN_ID
```

This uses GitHub's existing repository access. A missing artifact can indicate setup failure, cancellation, a disabled test layer or expiry. Check the corresponding job conclusion before drawing a pass/fail conclusion. Keep PR smoke, default-branch regression, local selections and mutation attempts identifiable. [GitHub artifact instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)

## Unified execution report

The dashboard supports local execution results and separate CI pass rates for C#, Jest, and Playwright. The C# card reads the matching TRX, and the Jest card reads JUnit. One reference run recorded 140 C# passes, 188 Jest passes and one Jest skip. The C# card can import this run. The historical Jest count is available from the original report, which lacks the file identities required by the importer. Raw files may expire under the retention policy above. [Merge Regression Suite run 48727059368](https://github.com/ravs788/todo-solution/actions/runs/48727059368)

The current Jest reporter includes the source file on each case and emits suite setup errors. Legacy JUnit files may lack file identities, so repeated names can occur across suites. Use the original report for those runs and treat case-level identity as unavailable.

### Allure execution report

Allure 3 combines C# xUnit v3 execution via VSTest TRX, file-keyed Jest JUnit XML, and both primary Playwright JSON reports. The existing runners and artifacts supply the input. Playwright attempts for one test appear together, with the final attempt counted once. An incomplete layer appears as a broken import entry. The report includes test names and statuses. Failure text, logs, traces, and attachments remain in the original artifacts. Coverage and mutation remain in the Quality Dashboard. [Allure test identifiers](https://allurereport.org/docs/how-it-works-test-identifiers/) · [Allure xUnit adapter compatibility](https://allurereport.org/docs/xunit/)

#### Retained local runs

From the repository root, install the pinned Allure CLI once with Node 24:

```bash
bash sh-scripts/with_node.sh npm ci --prefix quality-dashboard/allure --ignore-scripts --no-audit --no-fund
```

```bat
bat-scripts\with_node.bat npm ci --prefix quality-dashboard/allure --ignore-scripts --no-audit --no-fund
```

Run the launcher for your platform whenever you want to rebuild and open the report:

```bash
bash sh-scripts/run_allure_report.sh
```

```bat
bat-scripts\run_allure_report.bat
```

Each invocation writes standalone HTML in a fresh `artifacts/allure/local-runs.*` directory and prints its location. Pass `--no-open` to generate the file without opening a browser. The report groups runs by source file and keeps Playwright projects and retries identifiable. Its `source.json` lists included, duplicate, incomplete and discovery-only files. Only retained local TRX, Jest JUnit and Playwright JSON files are available to this command. To keep old runs, preserve their source reports before a test runner replaces them.

#### GitHub Actions runs

After this workflow reaches `main`, successful, failed, and timed-out **Merge Regression Suite** attempts on `main` automatically trigger **Allure Execution Report**. Open that workflow under **Actions**, select the run named for the regression run ID, and download its `allure-execution-report` artifact. Documentation-only runs skip report generation. For an older run whose source artifacts are still available, select **Run workflow** and enter its run ID. The latest attempt must be complete.

Extract the artifact and open `index.html`. `source.json` links to the exact regression attempt and lists its conclusion, artifact IDs, per-layer counts, and source report hashes. The artifact expires after seven days.

To generate a report locally with Node 24, Python 3.10+, and an authenticated GitHub CLI, run from the repository root and replace `RUN_ID` with the source run number:

```bash
bash sh-scripts/with_node.sh npm ci --prefix quality-dashboard/allure --ignore-scripts --no-audit --no-fund
mkdir -p "$PWD/artifacts/allure"
report_root="$(mktemp -d "$PWD/artifacts/allure/run.XXXXXX")"
python3 -B sh-scripts/prepare_allure_report.py --repository ravs788/todo-solution \
  --run-id RUN_ID --output "$report_root/results"
bash sh-scripts/with_node.sh node quality-dashboard/allure/node_modules/allure/cli.js \
  generate "$report_root/results" --config quality-dashboard/allure/allurerc.json \
  -o "$report_root/report" --report-name "Todo solution execution report"
cp "$report_root/results-source.json" "$report_root/report/source.json"
```

Open `$report_root/report/index.html`. Add `--run-attempt ATTEMPT` to select a specific GitHub attempt. To use files you already downloaded, replace `--repository` with `--artifacts PATH --run-attempt ATTEMPT`. Supply the directory that contains the four artifact folders and keep their original artifact names.
