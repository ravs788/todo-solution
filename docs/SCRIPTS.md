# Script entry points

[Documentation](README.md) · [Machine-readable mapping](../sh-scripts/script-map.json)

Every Bash `.sh` launcher has a same-name Windows `.bat` counterpart. Run Bash with `bash sh-scripts/<name>.sh`; on Windows Command Prompt use `bat-scripts\<name>.bat`. Paths are resolved from the launcher location, so the dashboard can be started from another working directory. Relative user-supplied input/output paths remain relative to the caller where applicable. Installation is separate from startup/test execution.

| Bash | Windows batch | Purpose |
| --- | --- | --- |
| [`check_script_mapping.sh`](../sh-scripts/check_script_mapping.sh) | [`check_script_mapping.bat`](../bat-scripts/check_script_mapping.bat) | Check the complete Bash/batch launcher inventory |
| [`open_vscode.sh`](../sh-scripts/open_vscode.sh) | [`open_vscode.bat`](../bat-scripts/open_vscode.bat) | Open VS Code with the pinned Node runtime |
| [`publish_spa.sh`](../sh-scripts/publish_spa.sh) | [`publish_spa.bat`](../bat-scripts/publish_spa.bat) | Build a new combined SPA/API deployment directory |
| [`run_all_tests.sh`](../sh-scripts/run_all_tests.sh) | [`run_all_tests.bat`](../bat-scripts/run_all_tests.bat) | Run C# and Jest, or use `--full` for coverage, headed Playwright, tooling, and mutation |
| [`run_allure_report.sh`](../sh-scripts/run_allure_report.sh) | [`run_allure_report.bat`](../bat-scripts/run_allure_report.bat) | [Generate and open an Allure report from retained local runs](TEST_REPORTS.md#retained-local-runs) |
| [`run_backend.sh`](../sh-scripts/run_backend.sh) | [`run_backend.bat`](../bat-scripts/run_backend.bat) | Alias for C# backend startup with dotnet watch |
| [`run_backend_mutation_tests.sh`](../sh-scripts/run_backend_mutation_tests.sh) | [`run_backend_mutation_tests.bat`](../bat-scripts/run_backend_mutation_tests.bat) | Run bounded native mutations and validate fresh reports |
| [`run_backend_seeded.sh`](../sh-scripts/run_backend_seeded.sh) | [`run_backend_seeded.bat`](../bat-scripts/run_backend_seeded.bat) | Start watch backend with development fixture data |
| [`run_backend_tests.sh`](../sh-scripts/run_backend_tests.sh) | [`run_backend_tests.bat`](../bat-scripts/run_backend_tests.bat) | Alias for native C# tests |
| [`run_csharp_backend.sh`](../sh-scripts/run_csharp_backend.sh) | [`run_csharp_backend.bat`](../bat-scripts/run_csharp_backend.bat) | Start the C# backend with dotnet watch |
| [`run_csharp_tests.sh`](../sh-scripts/run_csharp_tests.sh) | [`run_csharp_tests.bat`](../bat-scripts/run_csharp_tests.bat) | Run native C# tests and emit TRX |
| [`run_frontend.sh`](../sh-scripts/run_frontend.sh) | [`run_frontend.bat`](../bat-scripts/run_frontend.bat) | Start the installed frontend with the pinned Node runtime |
| [`run_frontend_mutation_tests.sh`](../sh-scripts/run_frontend_mutation_tests.sh) | [`run_frontend_mutation_tests.bat`](../bat-scripts/run_frontend_mutation_tests.bat) | Run bounded Jest mutations and validate fresh reports |
| [`run_frontend_tests.sh`](../sh-scripts/run_frontend_tests.sh) | [`run_frontend_tests.bat`](../bat-scripts/run_frontend_tests.bat) | Clean frontend reports and run installed Jest |
| [`run_playwright_tests.sh`](../sh-scripts/run_playwright_tests.sh) | [`run_playwright_tests.bat`](../bat-scripts/run_playwright_tests.bat) | Run installed acceptance tooling against running apps |
| [`run_quality_dashboard.sh`](../sh-scripts/run_quality_dashboard.sh) | [`run_quality_dashboard.bat`](../bat-scripts/run_quality_dashboard.bat) | Regenerate HTML and serve the local dashboard until Ctrl+C |
| [`sync_quality_dashboard.sh`](../sh-scripts/sync_quality_dashboard.sh) | [`sync_quality_dashboard.bat`](../bat-scripts/sync_quality_dashboard.bat) | Download verified CI scores and durable history; generate the dashboard |
| [`with_node.sh`](../sh-scripts/with_node.sh) | [`with_node.bat`](../bat-scripts/with_node.bat) | Run a command with the required Node major |

## Full test run

Use `--full` to run C# and Jest with coverage, Python tooling tests, Playwright preflight unit tests, all configured Playwright API and UI projects in headed mode, and the backend and frontend Stryker mutation suites. The mutation commands use the repository's bounded configurations. The intentionally flaky runner pilot remains a separate opt-in check.

Start the seeded backend and frontend as described in [Getting started](GETTING_STARTED.md#start-the-application). The full runner uses these services and the existing report paths. It requires Python 3.10+, the standard test dependencies and Chromium, and the backend Stryker tool restored with `dotnet tool restore` from `todo-backend`.

```bash
bash sh-scripts/run_all_tests.sh --full
bash sh-scripts/run_all_tests.sh --full --dry-run
```

```bat
bat-scripts\run_all_tests.bat --full
bat-scripts\run_all_tests.bat --full --dry-run
```

The runner continues through independent stages after a failure, prints a summary, and returns the first failure's exit code. The dry run prints commands without launching suites or modifying reports. Existing local reporters feed the quality dashboard.

## Dashboard

First authenticate GitHub CLI (`gh auth login`) and sync existing CI results:

```bash
bash sh-scripts/sync_quality_dashboard.sh
```

```bat
bat-scripts\sync_quality_dashboard.bat
```

Sync is read-only by default; `--persist` explicitly enables a validated append to the fixed data branch. See [CI history and delivery](../quality-dashboard/CI.md).

```bash
bash sh-scripts/run_quality_dashboard.sh
bash sh-scripts/run_quality_dashboard.sh --port 8766
```

```bat
bat-scripts\run_quality_dashboard.bat
bat-scripts\run_quality_dashboard.bat --port 8766
```

Open the printed localhost URL. Both launchers prefer synced `artifacts/quality-dashboard/ci/history.json` (falling back to the earlier local `history.json`), then serve `artifacts/quality-dashboard/site/` on `127.0.0.1`. Keep the terminal open; Ctrl+C stops the owned server. `--port 0` selects an available port, and `--history "path with spaces/history.json"` chooses another existing history. The viewer can start with an empty history. It serves generated HTML and refreshes visible tabs after completed local reports, updated CI history, or edits to the dashboard renderer and assets. See [automatic updates and limits](../quality-dashboard/README.md#automatic-updates-after-local-runs).

## Prerequisites and boundaries

Both platforms require the repository’s pinned .NET SDK and Node major for the corresponding tasks. Install frontend/E2E dependencies and mutation tools before launching them. Windows mutation, dashboard and mapping launchers require Python 3.10+ available as `python`; Bash uses `python3`. Windows publishing and Playwright forwarding use included PowerShell helpers (`powershell.exe`, Windows PowerShell 5.1+); no execution-policy bypass is applied. Use an environment permitted to run repository scripts.

`with_node` prefers the repository-local Node runtime when present, validates `.nvmrc`, and fails instead of silently choosing a different major. Frontend startup does not install dependencies. Backend launchers use `dotnet watch`; data may reset after a restart. `run_all_tests` defaults to native/Jest only; `run_all_tests csharp --e2e` additionally invokes installed Playwright. The launcher defaults do not override the active user instruction for headed execution: pass `--headed` to the dedicated Playwright launcher when required. Both platforms consume the first `csharp` selector before forwarding Playwright options.

Publishing refuses an existing destination, stages the build, and forces a same-origin API base even when a saved frontend `.env` points to a development backend. `TODO_SPA_SAME_ORIGIN=true` is a build-only marker used by the publishing launchers because Windows PowerShell cannot reliably retain an explicitly empty environment value. Normal frontend startup keeps its configured API target.

PowerShell and Python helpers are implementation dependencies of the batch entry points, not additional `.sh` launchers requiring duplicate wrappers. Python/JavaScript validation and runtime helper files similarly retain their native extensions. Keep the mapping exhaustive in both directions:

```bash
bash sh-scripts/check_script_mapping.sh
```

```bat
bat-scripts\check_script_mapping.bat
```

The static inventory check runs in the frontend CI job before dependency installation. It verifies names/files, not Windows runtime equivalence. Windows runtime verification is pending; current development and headed browser checks run on macOS. In particular, do not infer that signing policies, installed SDK paths or Windows argument forwarding were executed locally merely because the inventory check passed.


The quality viewer now captures completed local script/Test Explorer reports and refreshes visible tabs automatically; it also polls CI read-only every five minutes. Both Bash/batch entry points use the same Python implementation. See [automatic updates and limits](../quality-dashboard/README.md#automatic-updates-after-local-runs); `--ci-sync-seconds 0` disables remote polling. Runner exit codes remain authoritative; reporting never turns failed tests green.
