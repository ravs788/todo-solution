# Getting started

[Documentation](README.md) · [Configuration and tests](REFERENCE.md)

## Prerequisites

Use a full repository checkout, Bash, the .NET SDK selected by [global.json](../todo-backend/global.json), and Node.js 24 from [.nvmrc](../.nvmrc). The C# build embeds the shared root fixture, so copying only the backend directory is insufficient. Current instructions target macOS/Linux; Windows runtime verification is deferred.

From the repository root, select Node 24 (`nvm use` if installed), then install the lockfile versions:

```bash
npm ci --prefix todo-frontend
npm ci --prefix tests-e2e
```

For browser tests, install the matching Chromium from the E2E directory:

```bash
cd tests-e2e
npx playwright install chromium
cd ..
```

The CI Ubuntu job additionally installs browser OS dependencies with `--with-deps`. Do not substitute an unsupported Ubuntu image or assume a system Chrome matches the pinned Playwright browser.

## Start the application

In one terminal, from the repository root:

```bash
bash sh-scripts/run_backend.sh --DevelopmentData:Enabled=true
```

`bash sh-scripts/run_backend_seeded.sh` runs the same seeded command and forwards any extra app arguments.

In a second terminal, from the repository root:

```bash
bash sh-scripts/run_frontend.sh
```

Open http://localhost:3000. The backend listens on http://localhost:8082. Check http://localhost:8082/health/live and http://localhost:8082/api/db-health; the latter tests database access. Development OpenAPI is at http://localhost:8082/openapi/v1.json.

The explicit seed flag creates the public local accounts listed in the [root README](../README.md#start-locally). Their single definition is [development-accounts.json](../test-data/development-accounts.json). Log in as the task owner to manage Todos. Registration creates a pending USER; sign in as the administrator and approve the exact account in the Admin Panel before attempting its login. Existing accounts are preserved by repeated seeding. Editing the fixture affects a rebuilt, newly started host; it does not rename accounts in a running process.

## Data lifetime and stopping

Stop each owned terminal process with Ctrl+C. Stopping the backend permanently discards all in-memory accounts, Todos, tags, subscriptions and reminder state. Its JWT signing key and WebPush VAPID identity also change on restart. Recreate data, sign in again and resubscribe to push. There is no persisted database, import step or automatic backup.

Restarting only the frontend preserves backend data. Email/password recovery is unavailable; its UI is disabled. A fresh seeded host is the simplest reset when discarding local data is intentional.

## Verify a change

See [test commands and reports](REFERENCE.md#test-commands-and-reports). Native .NET and Jest suites do not need separately running apps. Playwright API/UI checks need the seeded backend and frontend. UI runs are headless by default; append `--headed` or `--debug` when debugging locally. Recovery cases remain explicitly deferred and are not evidence of recovery support.

## Troubleshooting

| Symptom | Check and action |
| --- | --- |
| A module exists but webpack cannot resolve it after a branch switch | Stop only the frontend, select Node 24, restart its launcher. Preserve the backend if its data matters. |
| Login fails after restarting the backend | Old accounts/tokens are gone. Start with the explicit seed flag or register and approve a fresh account, then sign in again. |
| Playwright stops before any test with `E2E preflight: ... (HTTP 401)` | The backend at `E2E_API_BASE_URL` is unseeded or predates a fixture change. Restart it with `bash sh-scripts/run_backend_seeded.sh`. Restarting discards its in-memory data. |
| Playwright stops before any test with `E2E preflight: backend is not reachable` | Start the seeded backend, or point `E2E_API_BASE_URL` at the running one. |
| Updated fixture credentials do not work on an existing host | Existing credentials are never overwritten. Use a fresh host when data loss is acceptable, or explicitly register/approve a new account. |
| API calls reach an unexpected backend | Inspect the frontend process's `REACT_APP_API_BASE_URL`, saved `.env`, and test URL overrides. Restart the frontend after changing its environment. |
| Browser executable is missing | Run the Chromium installation above using the same Node/Playwright installation and browser-cache environment used for execution. |
| No .NET tests appear in the editor | Open the full repo with C# Dev Kit and select `todo-backend/TodoBackend.slnx`; build/restore it. CLI verification uses the backend test runner. Editor settings are local and ignored. |
| Port 3000 or 8082 is occupied | Identify the owner before stopping anything. Preserve unrelated processes and remember the backend's data lifetime. |

Changing the frontend URL or API override does not reconfigure backend CORS: the current policy permits `http://localhost:3000` only. See [configuration](REFERENCE.md#configuration).
