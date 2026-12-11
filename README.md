# Todo solution

React frontend with an ASP.NET Core C# backend and SQLite in-memory storage.
The .NET solution is [TodoBackend.slnx](todo-backend/TodoBackend.slnx).
Java/Maven were retired from the active tree in C18.

## Documentation

Start with [getting started](docs/GETTING_STARTED.md) or browse the [documentation index](docs/README.md) for architecture, configuration/test reference, contribution and security/data-lifetime guidance.

Component guides: [Backend](todo-backend/README.md) · [Frontend](todo-frontend/README.md) · [Playwright tests](tests-e2e/README.md). Migration records below retain historical compatibility decisions.

For a combined production SPA/API artifact with direct-route refresh support, see [publishing instructions](docs/GETTING_STARTED.md#publish-the-spa-and-api-together). The [deployment index](docs/deployment/README.md) also links to the archived hosting plans and templates.

## Start locally

Install the SDK pinned in `todo-backend/global.json` and Node.js 24.
The root install provides a local Node 24 runtime; Bash launchers select it without changing your global Node. `.nvmrc` defines the required major for local checks and CI. Install JavaScript dependencies once:

```sh
npm ci
bash sh-scripts/with_node.sh npm ci --prefix todo-frontend
bash sh-scripts/with_node.sh npm ci --prefix tests-e2e
```

For Test Explorer, fully quit VS Code and reopen with `bash sh-scripts/open_vscode.sh` so its extensions inherit Node 24. See [IDE setup](docs/GETTING_STARTED.md#vs-code-test-explorer).

Run each command in its own terminal from the repository root:

```sh
bash sh-scripts/run_backend.sh --DevelopmentData:Enabled=true
bash sh-scripts/run_frontend.sh
```

Frontend: http://localhost:3000. Backend: http://localhost:8082.
Both the saved direct API URL and development proxy use 8082.
`REACT_APP_API_BASE_URL` can override both for a frontend process.
The Bash backend launcher defaults to Development and forwards app arguments.
`bash sh-scripts/run_backend_seeded.sh` is shorthand for the seeded backend command.
Windows equivalents are `bat-scripts\run_backend.bat --DevelopmentData:Enabled=true`
(or `bat-scripts\run_backend_seeded.bat`) and `bat-scripts\run_frontend.bat`.

The explicit Development seed option creates these public local fixtures:

| Username | Password | Role |
| --- | --- | --- |
| admin | password | ADMIN |
| active-task-owner | password123 | USER |

Shared public fixture definitions live in [development-accounts.json](test-data/development-accounts.json), embedded by the C# seeder and resolved by Playwright's [account helper](tests-e2e/fixtures/accounts.ts). Scenario JSON selects `taskOwner` or `administrator`; dynamic applicants/ordering owners use a purpose prefix plus UUID. These are local fixtures, not deployment secrets. The immutable authentication compatibility vector is historical test evidence, not a created runtime account, and is kept unchanged.

A fresh seeded host creates the names above. Existing running hosts are not renamed or reset automatically; add/approve the new task-owner account explicitly when keeping old in-memory data, or use the new fixtures after your next intentional backend restart.

Without the option, startup creates no demo users. Production ignores it. Production instead requires `BootstrapAdmin__Username` and `BootstrapAdmin__Password` to create the initial ACTIVE ADMIN. See [initial administrator setup](docs/GETTING_STARTED.md#configure-the-initial-administrator). No default production password is shipped.
Registration creates a PENDING account; an admin must approve it before login.
Alternatively configure `DevelopmentAdmin:Username` and `DevelopmentAdmin:Password`
through environment variables or .NET User Secrets for a local admin.

## Data and supported features

Each host owns a relational SQLite **in-memory** database. Stopping or restarting
it permanently clears users, Todos, tags, subscriptions, and reminder state.
JWT/VAPID signing identities also change. Recreate accounts, sign in again and
resubscribe to push after a restart. No disk/SQL Server persistence or data import
is provided.

The backend supports registration/login, admin approval, owner-scoped Todo CRUD,
priority/tags/ordering, frontend undo/redo, WebPush subscriptions and reminders.
The reminder worker polls every 30 seconds; set `Reminders__Enabled=false` before
startup to disable it. It retries eligible failures up to three attempts. Browser
push requires permission and a valid subscription. External delivery can duplicate
at a crash boundary; the service worker uses notification tags for replacement.

**Email/password recovery (C11) remains deferred.** The login recovery button is
disabled and direct recovery URLs show an unavailable page. No Gmail credentials
or SMTP implementation are included. Recovery tests are reported as deferred,
not passed. This is a local development migration; shared deployment and hosted
full regression acceptance are not implied by the verified hosted smoke run.

## Tests

Install a Playwright browser once from `tests-e2e`:

```sh
cd tests-e2e
npx playwright install chromium
```

From the repository root:

```sh
bash sh-scripts/run_all_tests.sh       # .NET and Jest
bash sh-scripts/run_all_tests.sh --full # Coverage, headed Playwright, tooling checks, and mutation
bash sh-scripts/run_backend_tests.sh   # .NET only
bash sh-scripts/run_frontend_tests.sh  # Jest only
# Apps must already be running; use the lockfile-matched bundled Chromium:
bash sh-scripts/run_playwright_tests.sh csharp --workers=1 --retries=0 --project=api --project=ui
# Full viewport matrix:
bash sh-scripts/run_playwright_tests.sh csharp --workers=1 --retries=0 --project=api --project=ui --project=ui-mobile --project=ui-tablet --project=ui-desktop
```

`PW_BROWSER_CHANNEL=chrome` is an optional system-browser override; the reproducible baseline uses the bundled revision. Browser entry points
run headless by default; add `--headed` (or `--debug`) for local debugging. `E2E_API_BASE_URL` and `E2E_BASE_URL` override test URLs.
`E2E_ACTIVE_ONLY=true` excludes deferred recovery cases instead of reporting them
as fixme; neither mode establishes recovery support. Add `--e2e` after `csharp`
to the all-tests command to include browser checks. The full sequence expects
the frontend and seeded backend to be running. See [full test run](docs/SCRIPTS.md#full-test-run)
for prerequisites, Windows usage, and a dry run.

Reports: native TRX in `todo-backend/test-results/`, Jest XML in
`todo-frontend/test-results/`, Playwright XML/HTML in
`tests-e2e/test-results/csharp/` and `tests-e2e/pw-html-report/csharp/`.
CI uses the pinned .NET SDK, Node 24, Ubuntu 24.04 and headless Chromium.
PR jobs filter smoke cases; main-branch jobs run primary API/UI acceptance.
Hosted PR smoke CI passed on Ubuntu 24.04 (see the review ledger). Windows execution remains deferred; full viewport CI coverage is not claimed.

Open the repository with C# Dev Kit, Jest and Playwright extensions for test
discovery. The backend test project is
`todo-backend/tests/TodoBackend.Tests/TodoBackend.Tests.csproj`.

### Coverage

CI collects .NET and Jest coverage and publishes separate `code-coverage-backend` and `code-coverage-frontend` artifacts.
Run the same collection locally from the repository root:

```sh
bash sh-scripts/run_backend_tests.sh --configuration Release --collect:"XPlat Code Coverage" --settings coverage.runsettings
bash sh-scripts/run_frontend_tests.sh --coverage
```

The backend collector uses VSTest and includes the API assembly. Frontend coverage
includes runtime JS/JSX sources, excluding test files and test setup. Reports are
`todo-backend/test-results/**/coverage.cobertura.xml` and
`todo-frontend/coverage/` (LCOV, Cobertura and JSON summary). CI verifies that line
and branch denominators are nonzero. The measured baseline and its limits are in
the review ledger; no arbitrary coverage threshold is imposed.

## Diagnostics and rollback history

`GET /health/live` reports process liveness. `GET /health/ready` checks an
application database table and returns 200 when ready or 503 on failure.
`GET /api/db-health` retains its legacy response.
Development OpenAPI: http://localhost:8082/openapi/v1.json.

The complete coexistence revision is `68646e4`, also tagged locally as
`archive/java-backend`. To inspect/restore Java, stop local app processes first,
then create a separate branch/worktree from that revision. For example:

```sh
git worktree add ../todo-java-reference 68646e4
```

That revision uses independent Java data; it cannot recover C# memory writes. It also retains the historical Java findings listed in the review ledger.
The archive tag is local. The migration branch retains the rollback commit in its history, so use the SHA above when the tag is unavailable. Old deployment and
architecture proposals retain historical labels and are not operational setup.

[Migration status and decisions](docs/architecture/csharp-migration-plan.md) ·
[Test migration map](docs/architecture/csharp-test-migration.md) ·
[API contracts](docs/architecture/csharp-migration-contracts.md) ·
[Review ledger](docs/REVIEW.md)

If switching branches leaves the frontend reporting a missing module that exists in the
checkout, stop and restart only the frontend after selecting Node 24. Keep the
backend running to preserve its in-memory data. See [troubleshooting](docs/GETTING_STARTED.md#troubleshooting) for other setup issues.

### Focused ordering regression

With Node 24, the seeded C# API and frontend running, run from the repository root:

```bash
bash sh-scripts/run_playwright_tests.sh csharp --project=ui ui-tests/todo-drag-drop.spec.ts --workers=1 --retries=0
```

The scenario creates its own approved ordering owner and 12 Todos, drags on page two, checks the submitted full order, reloads to verify persistence, and removes its own Todos. The temporary account remains until the in-memory backend stops; touch dragging is outside this desktop gesture scenario.

### Flaky-test gate pilot

The normal Playwright run also writes `tests-e2e/test-results/csharp/results.json`; inspect each test's `status` and `results` attempts to track retry incidence. CI currently uses `--retries=0`. The stricter retry gate remains an opt-in pilot while normal-run evidence is collected.

From the repository root with Node 24 and the matching Chromium installed:

```bash
# Expected exit 1: the deliberately failing first attempt passes on retry,
# but failOnFlakyTests rejects the flaky result. No running app is needed.
bash sh-scripts/run_playwright_tests.sh csharp --config playwright.flaky-gate.config.ts

# Expected exit 0: the identical control is flaky but the gate is disabled.
PW_FLAKY_GATE_CONTROL=disabled bash sh-scripts/run_playwright_tests.sh csharp --config playwright.flaky-gate.config.ts
```

Both runs use headless Chromium by default and write JSON under `tests-e2e/test-results/flaky-gate/{enforced,control}/results.json`. Each report must contain exactly one flaky case with a failed attempt followed by a passed attempt, and no unexpected failure. The intentional fault is in `runner-checks`, outside every normal API/UI project, so it is never part of the application acceptance suite.

To check Todo API isolation while the seeded C# backend is running:

```bash
bash sh-scripts/run_playwright_tests.sh csharp --project=api api-tests/api-todos.spec.ts --grep 'should get todo by id' --workers=1 --retries=0
```

Every Todo API case creates and deletes its own uniquely named Todo; the single-case command does not rely on the creation test running first.
