# Configuration and test reference

[Documentation](README.md) · [Getting started](GETTING_STARTED.md)

## Configuration

Backend defaults come from [appsettings.json](../todo-backend/src/TodoBackend.Api/appsettings.json), then normal .NET configuration providers; environment variables use double underscores for nested keys, and command-line arguments override application settings. Development User Secrets use the API project's configured UserSecretsId. The Bash backend launcher defaults `ASPNETCORE_ENVIRONMENT` to `Development` unless already set. A direct `dotnet run` invocation must select its own environment if Development behavior is wanted.

| Setting | Default / effect |
| --- | --- |
| `Urls` / launcher argument `--urls` | `http://localhost:8082` |
| `Api:Title` / `Api__Title` | `Todo Backend API`; required, at most 100 characters; startup validates it |
| `DevelopmentData:Enabled` / `DevelopmentData__Enabled` | false; public fixture seeding requires Development as well |
| `BootstrapAdmin:Username`, `BootstrapAdmin:Password` / `BootstrapAdmin__Username`, `BootstrapAdmin__Password` | required in Production, optional together elsewhere; creates an ACTIVE ADMIN if absent; username has no surrounding whitespace, password minimum 12 characters / maximum 72 UTF-8 bytes; existing ACTIVE ADMIN is preserved, conflicting role/status stops startup |
| `DevelopmentAdmin:Username`, `DevelopmentAdmin:Password` | unset; both required to bootstrap a new local ACTIVE ADMIN in Development; existing accounts are preserved |
| `Reminders:Enabled` / `Reminders__Enabled` | true; false disables the worker's polling loop |
| `REACT_APP_API_BASE_URL` | frontend saved `.env`: `http://localhost:8082`; process environment overrides it; also adjusts Vite’s development proxy target; explicit empty string uses same-origin URLs |
| `E2E_API_BASE_URL` | Playwright only: default `http://localhost:8082/api` (includes `/api`) |
| `E2E_BASE_URL` | Playwright only: default `http://localhost:3000` |
| `E2E_BACKEND` | `csharp`; other backend selections are rejected |
| `E2E_ACTIVE_ONLY` | false; true excludes deferred `@recovery` cases instead of reporting fixme |
| `PW_BROWSER_CHANNEL` | unset uses bundled Chromium; `chrome` optionally selects installed Chrome |
| `PW_SUPPRESS_CONSOLE` | Node-side spec console output suppressed unless set to `false` |
| `PW_FLAKY_GATE_CONTROL` | only the opt-in pilot config: `disabled` selects its positive control |

There is no configurable CORS origin list: [Program.cs](../todo-backend/src/TodoBackend.Api/Program.cs) permits `http://localhost:3000`. Test URL overrides do not change frontend routing or CORS. There are no email, SQL Server, persistent JWT-key or persistent VAPID-key settings.

## Test commands and reports

Run these from the repository root after dependency installation. Native tests build the solution using the SDK pin. Jest 30 uses the frontend lockfile and explicit `jest.config.js`/Babel configuration. `npm --prefix todo-frontend run build` runs ESLint and Vite; its entry is `todo-frontend/index.html`, with output in `todo-frontend/build` by default. Browser tests need running seeded apps.

```bash
bash sh-scripts/run_all_tests.sh
bash sh-scripts/run_backend_tests.sh --configuration Release
bash sh-scripts/run_frontend_tests.sh
bash sh-scripts/run_playwright_tests.sh csharp --project=api --project=ui --workers=1 --retries=0
```

`run_all_tests.sh` runs native .NET then Jest, and stops on failures. Playwright API/UI runs first log in as each development account and stop with one `E2E preflight` error when the backend is unreachable or unseeded; `npm --prefix tests-e2e run test:preflight` unit-tests that check without running apps. Its optional browser form is `bash sh-scripts/run_all_tests.sh csharp --e2e`; that uses the default Playwright project selection (all configured projects). Prefer explicit projects for a focused check. Browser runs default to headless. Append `--headed` for a visible local debug run or `--debug` for the inspector. The wrapper enforces Node 24 and preserves runner exit status.

| Layer | Location and selection | Outputs |
| --- | --- | --- |
| Native | `todo-backend/tests/TodoBackend.Tests`; xUnit/VSTest; pass `--filter` through the backend script | `todo-backend/test-results/dotnet.trx` |
| React | `todo-frontend/src/test`, hook/service/component test folders; forward Jest filters through the frontend script | `todo-frontend/test-results/junit.xml` |
| Playwright API | project `api`, `tests-e2e/api-tests` | XML/JSON: `tests-e2e/test-results/csharp/results.{xml,json}` |
| Playwright UI | `ui` plus optional `ui-mobile` (375×812, touch), `ui-tablet` (768×1024), `ui-desktop` (1280×800) | HTML: `tests-e2e/pw-html-report/csharp/`; failure artifacts under test-results |

The regular local Playwright retry default is two. CI and the examples above use zero retries. JSON results retain attempts/status for retry measurement. Runs overwrite reports at their configured locations; preserve evidence separately when comparing runs. Skipped/fixme recovery cases are not passes. Some UI scenarios explicitly skip smaller viewports or native drag on touch.

Collect coverage with:

```bash
bash sh-scripts/run_backend_tests.sh --configuration Release --collect:"XPlat Code Coverage" --settings coverage.runsettings
bash sh-scripts/run_frontend_tests.sh --coverage
```

Native Cobertura XML is under `todo-backend/test-results/**/coverage.cobertura.xml` and includes the API assembly. Frontend LCOV/Cobertura/JSON summary is under `todo-frontend/coverage/`. Do not add duplicate collector reports together or treat a passing test count as line/branch coverage. Generated reports/build output are ignored.

## Focused reliability checks

See [Playwright's component guide](../tests-e2e/README.md) for isolated Todo lookup, paginated drag and the intentional flaky-gate pilot. The pilot is opt-in, reports to separate `flaky-gate/enforced` and `flaky-gate/control` directories, and deliberately returns failure when the retry gate works. It is excluded from normal projects.

## CI and limits

[PR smoke](../.github/workflows/pr-tests.yml) filters `@smoke`; [main regression](../.github/workflows/merge-tests.yml) runs primary API/UI acceptance. Both call [the reusable job](../.github/workflows/reusable-test-template.yml): Ubuntu 24.04, pinned .NET SDK, Node 24, `npm ci`, browser installation, native/Jest coverage and headless acceptance. The job seeds ephemeral data and disables reminder polling during acceptance.

Artifacts `csharp-preview-results` and `code-coverage` are configured for seven-day retention. Coverage publication requires files and the job checks nonzero line/branch denominators. These describe checked-in configuration, not a claim that current local changes ran on GitHub. The viewport matrix, local debugging and flaky pilot are separate selections. Windows execution remains deferred.
