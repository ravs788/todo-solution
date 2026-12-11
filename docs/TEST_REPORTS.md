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

Allure Report 3 offers Jest and Playwright integrations. Its direct .NET adapter documents xUnit v2 support, while this repository uses xUnit v3. Pilot a TRX or JUnit import with a known run before choosing an adapter. Reconcile passes, failures, skips and retry behavior with the original results. Include a failed setup fixture and preserve each runner's output. Keep an Allure pilot local and check repository visibility before using GitHub artifacts for delivery. [Allure xUnit compatibility](https://allurereport.org/docs/xunit/) · [Jest](https://allurereport.org/docs/jest/) · [Playwright](https://allurereport.org/docs/playwright/)
