# Playwright acceptance tests

[Project overview](../README.md) · [Documentation](../docs/README.md) · [Test/report reference](../docs/REFERENCE.md#test-commands-and-reports)

Playwright API and UI scenarios target the running C# backend/React frontend. Node 24 is enforced by both the shared runner and Playwright config, including Test Explorer. From the repository root, install the local runtime, lockfile dependencies and matching bundled Chromium:

```bash
npm ci
bash sh-scripts/with_node.sh npm ci --prefix tests-e2e
bash sh-scripts/with_node.sh npm --prefix tests-e2e exec -- playwright install chromium
```

For the standard API/UI configuration, start seeded apps using [getting started](../docs/GETTING_STARTED.md). Before any spec runs, global setup ([seeded-backend-setup.ts](seeded-backend-setup.ts)) logs in once as each development account. It stops the run with one `E2E preflight` error if the backend is unreachable or unseeded. The flaky-gate configuration skips this check. `npm run test:preflight` (from `tests-e2e`) unit-tests the check against a local stub server and needs no running apps. It runs the TypeScript file directly, so it also needs Node 24. Run commands below from the repository root:

```bash
bash sh-scripts/run_playwright_tests.sh csharp --project=api --project=ui --workers=1 --retries=0
# Debug one UI file visibly:
bash sh-scripts/run_playwright_tests.sh csharp --project=ui ui-tests/login-users.spec.ts --headed --workers=1 --retries=0
```

The runner is pinned to Playwright 1.55.1, including its browser-installer security patch. After a Playwright dependency update, install its matching Chromium again using the command above; an older cached browser revision may not work.

Normal runs are headless; `--headed` and `--debug` are explicit local debugging options. From `tests-e2e`, `npm test`, `npm run test:api`, `npm run test:ui` and `npm run test:headed` use the same runner. `PW_BROWSER_CHANNEL=chrome` selects an optional system browser rather than the bundled reproducible baseline.

For IDE execution, fully quit VS Code and run `bash sh-scripts/open_vscode.sh` from the root. Changing Node in an integrated terminal does not update the extension host. See [Test Explorer setup](../docs/GETTING_STARTED.md#vs-code-test-explorer). `npm run e2e:test` at the root also uses the shared headless runner.

## API tests with a managed backend

From the repository root, run the API project with Playwright starting and stopping its own seeded .NET backend:

```bash
bash sh-scripts/run_playwright_tests.sh csharp --managed-api --headed --retries=0
```

The managed backend uses `127.0.0.1:18082` and an isolated in-memory database, even when `Database__FilePath` is set in the shell. Playwright fails if that port is occupied. The run verifies both fixture logins before executing any case. No frontend process is needed. To target an already running seeded backend, set `E2E_API_BASE_URL` to its API base, including `/api`. Playwright will leave that process running.

Managed API reports are under `tests-e2e/test-results/managed-api/` and `tests-e2e/pw-html-report/managed-api/`.

## UI tests with managed services

With the frontend dependencies and Playwright Chromium installed, run this from the repository root:

```bash
bash sh-scripts/run_playwright_tests.sh csharp --managed-ui --headed --retries=0
```

This runs the desktop `ui` project. Playwright starts the seeded backend on `127.0.0.1:18082` and the frontend on `127.0.0.1:13000`. The frontend proxies `/api` requests to the backend, and Playwright stops the processes it started when the run ends. Leave both ports free for a fully managed run.

Set `E2E_API_BASE_URL` to reuse an existing seeded API while Playwright manages the frontend. Set both `E2E_BASE_URL` and `E2E_API_BASE_URL` to use an already running frontend and its backend. UI reports are under `tests-e2e/test-results/managed-ui/` and `tests-e2e/pw-html-report/managed-ui/`. Use the standard launcher for the full viewport matrix.

The [Managed Playwright Smoke Trial](../.github/workflows/managed-playwright-trial.yml) runs the existing `@smoke` cases in separate API and UI jobs on pull requests that change the managed launcher, configuration, or frontend proxy. It uploads its own JSON, JUnit, HTML, and service logs for comparison with the existing PR smoke jobs.

### Compare the hosted smoke runs

After publishing the trial branch, use the **Managed Playwright Smoke Trial** and **PR Smoke Suite** runs for the same pull request and revision. A documentation-only PR skips the baseline acceptance jobs, so use a revision that runs both workflows.

1. For `api` and `ui`, compare `managed-playwright-trial-<project>` with `csharp-preview-results-<project>`. Check that the JSON and JUnit reports show the same smoke cases and outcomes and that the HTML reports open.
2. Confirm both managed jobs reach the smoke cases after fixture-login preflight. Use `managed-playwright.log` to confirm that only the UI job starts the frontend and to diagnose any startup or preflight failure.
3. Record both Actions run links, the tested revision, and any differences in [R114](../docs/REVIEW.md#r114). Review the results before switching the existing CI acceptance jobs to managed services.

## Layout and data

`api-tests` covers HTTP behavior; `ui-tests` uses page objects under `pages`. Shared development accounts come from [the root JSON](../test-data/development-accounts.json) through [fixtures/accounts.ts](fixtures/accounts.ts). Scenario JSON under `test-data` and `api-test-data` selects role keys resolved by `withAccount`. Dynamic applicants/ordering owners use purpose prefixes and unique suffixes. Tests clean up owned records where supported; accounts remain until the in-memory host stops. Do not reset or delete unrelated data.

Projects: `api`, `ui`, `ui-mobile`, `ui-tablet`, `ui-desktop`. The viewport projects emulate Chromium sizes/touch; they are not physical-device certification. Native desktop dragging is explicitly skipped on touch projects; narrow registration/approval is verified. Recovery cases remain fixme unless `E2E_ACTIVE_ONLY=true` excludes them. Neither mode verifies recovery.

XML/JSON: `tests-e2e/test-results/csharp/`; HTML: `tests-e2e/pw-html-report/csharp/`. Paths here are relative to the repository root. JSON includes attempt/status data; later runs overwrite reports. See [configuration](../docs/REFERENCE.md#configuration) for test URL and console settings.

## Focused checks

```bash
bash sh-scripts/run_playwright_tests.sh csharp --project=api api-tests/api-todos.spec.ts --grep 'should get todo by id' --workers=1 --retries=0
bash sh-scripts/run_playwright_tests.sh csharp --project=ui ui-tests/todo-drag-drop.spec.ts --workers=1 --retries=0
```

The six CRUD cases use unique owned records and assert exact-ID cleanup. The API case above creates its own Todo and can run independently. Shared-history checks use real keyboard Undo and toolbar Redo after route changes. The drag case creates its own owner and 12 Todos, reorders on page two, checks the submitted full order, and verifies it after reload. The case removes its Todos, and the account remains until the in-memory backend stops. The case covers desktop dragging.

## Todo API contract pilot

The [contract checks](api-tests/api-todo-contract.spec.ts) read the Development OpenAPI document and compare declared statuses, media types, and representative body fields with live responses for Todo lookup and creation. HTTP 400 can return Problem Details or a legacy string, depending on the validation path and requested media type. These cases run with the API regression project, including main-branch CI.

```bash
bash sh-scripts/run_playwright_tests.sh csharp --managed-api --headed --retries=0 api-tests/api-todo-contract.spec.ts
```

## Flaky-gate pilot

The opt-in [pilot config](playwright.flaky-gate.config.ts) collects only `runner-checks`, outside normal projects. It needs installed Chromium, but no running app:

```bash
# Expected exit 1 when the gate correctly rejects an intentional flaky pass:
bash sh-scripts/run_playwright_tests.sh csharp --config playwright.flaky-gate.config.ts
# Expected exit 0 for the otherwise identical disabled control:
PW_FLAKY_GATE_CONTROL=disabled bash sh-scripts/run_playwright_tests.sh csharp --config playwright.flaky-gate.config.ts
```

Each JSON report under `tests-e2e/test-results/flaky-gate/{enforced,control}/results.json` must contain one flaky case with attempts `failed` then `passed`, and no unexpected failure. Broad gate enforcement remains deferred while normal retry incidence is gathered. CI currently passes `--retries=0` to acceptance runs. Keep the intentional fault out of acceptance runs. Close only owned browser windows/tabs after headed debugging and preserve unrelated user sessions.
