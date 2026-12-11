# Getting started

[Documentation](README.md) · [Configuration and tests](REFERENCE.md)

## Prerequisites

Use a full repository checkout, Bash, the .NET SDK selected by [global.json](../todo-backend/global.json), and Node.js 24 from [.nvmrc](../.nvmrc). The C# build embeds the shared root fixture, so copying only the backend directory is insufficient. Current instructions target macOS/Linux; Windows runtime verification is deferred.

From the repository root, install the local Node 24 runtime, then install the component lockfile versions through the shared launcher. The initial `npm ci` can use your existing Node/npm; a Node 24 engine warning during this bootstrap is expected when starting from another major. Do not disable npm install scripts: the Node package installs the platform binary.

```bash
npm ci
bash sh-scripts/with_node.sh npm ci --prefix todo-frontend
bash sh-scripts/with_node.sh npm ci --prefix tests-e2e
```

For browser tests, install the matching Chromium from the E2E directory:

```bash
bash sh-scripts/with_node.sh npm --prefix tests-e2e exec -- playwright install chromium
```

The CI UI acceptance job additionally installs browser OS dependencies with `--with-deps`. Do not substitute an unsupported Ubuntu image or assume a system Chrome matches the pinned Playwright browser.

## VS Code Test Explorer

After the root `npm ci`, **fully quit VS Code** (Cmd+Q on macOS), then open the repository from an external terminal:

```bash
bash sh-scripts/open_vscode.sh
```

The launcher requires the `code` CLI on PATH; install it with VS Code's “Shell Command: Install 'code' command in PATH” command if needed. It opens this repository with the local Node 24 directory first on PATH. The equivalent npm alias is `npm run ide`.

Playwright extension 1.1.19 resolves and caches Node from the extension host's PATH. An already running VS Code instance can reuse its old environment even for a new window, so a terminal `nvm use` or Reload Window alone is insufficient. The installed extension has no Node executable setting; `playwright.env` and terminal-only PATH settings do not change its initial runtime selection. See the [extension resolver](https://github.com/microsoft/playwright-vscode/blob/v1.1.19/src/utils.ts) and [VS Code environment inheritance](https://code.visualstudio.com/docs/terminal/advanced#_environment-inheritance).

Refresh Test Explorer after reopening. The Playwright Output channel should resolve Node under this checkout's `node_modules/node/bin/`; the shared config rejects another major with an actionable diagnostic, including when the extension bypasses npm scripts. Select the normal `tests-e2e/playwright.config.ts` projects; keep the intentional flaky-gate pilot disabled. Start both services before UI execution and leave “Show Browser” off for normal headless runs.

For terminal commands, `bash sh-scripts/with_node.sh <command> [arguments...]` selects local Node 24, or accepts an already selected Node 24 when the local runtime is absent. It fails before executing tools on another major. Direct commands inside a component still require Node 24 on PATH (for example, `nvm use` at the root); frontend start/build/test lifecycle checks enforce this requirement and engine metadata advertises it. No global Node/version-manager configuration is changed.

## Start the application

In one terminal, from the repository root:

```bash
bash sh-scripts/run_backend.sh --DevelopmentData:Enabled=true
```

`bash sh-scripts/run_backend_seeded.sh` runs the same seeded command and forwards any extra app arguments. Both launchers use `dotnet watch`: supported C# edits apply through Hot Reload when saved. Startup/service-registration changes and unsupported edits can still require a host restart, which discards in-memory data and generated keys. Switching an already-running `dotnet run` host to watch mode requires one initial restart; editing the script alone does not change that process.

In a second terminal, from the repository root:

```bash
bash sh-scripts/run_frontend.sh
```

Open http://localhost:3000. The backend listens on http://localhost:8082. Check `/health/live` for process liveness or `/health/ready` for database-backed readiness. The legacy `/api/db-health` route retains its compatibility response. Development OpenAPI is at http://localhost:8082/openapi/v1.json.

The explicit seed flag creates the public local accounts listed in the [root README](../README.md#start-locally). Their single definition is [development-accounts.json](../test-data/development-accounts.json). Log in as the task owner to manage Todos. Registration creates a pending USER; sign in as the administrator and approve the exact account in the Admin Panel before attempting its login. Existing accounts are preserved by repeated seeding. Editing the fixture affects a rebuilt, newly started host; it does not rename accounts in a running process.

## Publish the SPA and API together

The C# host can serve the React production build from its published `wwwroot` directory. First [configure the initial administrator](#configure-the-initial-administrator), including the required backend environment variables in the shell that will run the artifact. From the repository root, after installing frontend dependencies:

```bash
bash sh-scripts/publish_spa.sh
cd artifacts/spa
ASPNETCORE_ENVIRONMENT=Production dotnet TodoBackend.Api.dll --urls http://localhost:8082
```

Use a free port, or intentionally stop the existing backend before using 8082; stopping it discards its in-memory data. Open the host URL directly (8082 in this example), rather than the development frontend on 3000. The publish command builds both components; the running artifact needs the matching .NET runtime. You can copy the entire output directory to another host with that runtime. TLS, reverse-proxy configuration and cloud provisioning depend on the chosen deployment environment and are not performed by this script.

The default output is ignored `artifacts/spa`. Pass a new directory as the first argument for another build. The script checks that the destination is available, stages both builds beside it, then renames the completed artifact into place on the same filesystem.

The frontend is built for the origin root, with an explicitly empty `REACT_APP_API_BASE_URL` so its API calls use the same host; the saved development `.env` does not bake `localhost:8082` into this bundle. The existing two-server development setup remains available. Changing an API address after a frontend build requires rebuilding it.

Direct requests or browser refreshes on extensionless frontend URLs such as `/settings`, `/create` and `/todo/42` serve `index.html`; React Router then handles the route and login state. Static files are served normally. `/api`, `/health` and `/openapi` are reserved for server endpoints and never rewritten to HTML, including unknown paths. Missing assets return 404. Only GET/HEAD requests use the SPA fallback. Without a bundled `wwwroot/index.html`, the host keeps its API-only behavior.

The deployment uses ephemeral in-memory storage unless you [enable single-host Production storage](#configure-single-host-production-storage). Production ignores public development seeding and bootstraps its configured administrator when absent. The publish script packages the application. Provision storage, secrets, and HTTPS as part of deployment.

## Configure the initial administrator

Production requires `BootstrapAdmin:Username` and `BootstrapAdmin:Password`. Supply them through a deployment secret/configuration provider or environment variables `BootstrapAdmin__Username` and `BootstrapAdmin__Password`; never put real credentials in source, frontend environment variables or committed `appsettings.json`. Development can use these settings too, or keep the existing opt-in public fixtures.

For a local Production API process, run the following from a **Bash shell** at the repository root (`bash` first if your terminal uses zsh). The password prompt does not echo or place the value in shell history:

```bash
export BootstrapAdmin__Username='workspace-administrator'
read -r -s -p 'Initial admin password: ' BootstrapAdmin__Password
printf '\n'
export BootstrapAdmin__Password
ASPNETCORE_ENVIRONMENT=Production bash sh-scripts/run_backend.sh
```

Use a free port if a backend is already running. Production startup fails before accepting requests if the credentials are missing, only one value is supplied, the username has leading/trailing whitespace, or the password is shorter than 12 characters or longer than 72 UTF-8 bytes. Use a private generated password; no default production password is provided. Development .NET User Secrets can store these keys, but User Secrets are not a production secret store.

Startup creates an ACTIVE ADMIN with a BCrypt password hash before public development fixtures run. Repeated bootstrap preserves an existing ACTIVE ADMIN's password/role/status. A matching non-admin or inactive account causes an error instead of being promoted, reactivated or overwritten. If configured credentials use the public development fixture's `admin` name, configured credentials take precedence; the public fixture password will not log in. Avoid that combination when running fixture-based E2E tests.

Changing these settings does not reset an existing account's password. With the default in-memory database, every host restart recreates the configured admin and discards other accounts and records. Other users register normally and require approval. No sample Todos, tags or browser push subscriptions are created by bootstrap. The old `DevelopmentAdmin` settings remain supported only in Development.

## Data lifetime and stopping

Stop each owned terminal process with Ctrl+C. By default, stopping the backend discards its in-memory accounts, Todos, tags, subscriptions and reminder state. Generated JWT and VAPID keys change across restarts.

Restarting only the frontend preserves backend data. Email/password recovery is unavailable; its UI is disabled. A fresh seeded host is the simplest reset when discarding local data is intentional.

### Keep local data across restarts

Development can opt into file-backed SQLite. Use a private, writable directory outside the public web root and the repository. From the repository root:

```bash
mkdir -p -m 700 "$HOME/.local/share/todo-solution"
Database__FilePath="$HOME/.local/share/todo-solution/todo.db" bash sh-scripts/run_backend_seeded.sh
```

On Windows, set `Database__FilePath` to an absolute path in an existing directory and use `bat-scripts\run_backend_seeded.bat`. Use the same path on restart. The seeder creates missing fixture accounts and preserves existing accounts. Use one backend process per file.

The database keeps application records, including stored push subscriptions. Use this file only in Development.

Startup applies the checked-in EF Core migrations to the configured file. Files created by the original Development implementation are adopted only if their schema matches the initial migration. For an unrecognized schema, startup stops before seeding. Stop the host and make a private copy of the database before running a newer build. Keep database copies outside source control.

### Configure single-host Production storage

Point `Database__FilePath` at an absolute path in a private, writable directory on a durable local volume, for example `/var/lib/todo-solution/todos.db`. Keep the database outside the application bundle and the public web root. Run one application instance per file. Use a client/server database when multiple hosts need shared writes. [SQLite guidance on network files](https://sqlite.org/useovernet.html)

Start with a new file. Production rejects Development files, including older ones with an existing schema and no environment marker. Development rejects files initialized in Production.

- Supply the [bootstrap administrator credentials](#configure-the-initial-administrator) and a stable [JWT signing key](#keep-login-sessions-across-restarts) through backend secrets.
- Supply the [VAPID key pair and contact](#keep-browser-push-across-restarts) if push reminders are enabled. For a deployment without push delivery, set `Reminders__Enabled=false`.
- Before upgrading, stop the application and back up the database. Startup applies the checked-in migrations before readiness. Restore a Production backup to the configured path while the host is stopped, and retain the signing secrets separately to preserve session and push identity.

Browser reminders are best effort. If the backend stops after the push provider accepts a send and before SQLite records it, the restarted worker may send the same reminder again. Use one backend instance per database file and a separate alerting system for workflows that require confirmed delivery. [Reminder delivery behavior](ARCHITECTURE.md#reminders-and-webpush)

### Keep login sessions across restarts

Set `Authentication:JwtSigningKey` in .NET User Secrets for local development or supply it through a backend secret provider. The environment variable is `Authentication__JwtSigningKey`. The value must be Base64 encoding at least 64 cryptographically random bytes. Use a distinct key for each environment and independent deployment.

With the same key and the same persisted account, an unexpired token still works after a restart. The backend checks the current account status and role on each protected request. Replacing the key invalidates old tokens, so users must sign in again. When the setting is omitted, the backend generates a key for that process. Startup rejects a configured key that is malformed or too short. [ASP.NET Core secret storage](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)

### Keep browser push across restarts

Generate a VAPID P-256 key pair once with a trusted Web Push tool. Configure both values through backend settings and keep the private key in a secret provider.

| Setting | Environment variable | Value |
| --- | --- | --- |
| `Vapid:PublicKey` | `Vapid__PublicKey` | Unpadded Base64URL public key in uncompressed P-256 format |
| `Vapid:PrivateKey` | `Vapid__PrivateKey` | Unpadded Base64URL private scalar of 32 bytes |
| `Vapid:Subject` | `Vapid__Subject` | Optional contact using a `mailto:` address or HTTPS URL |

Reuse the same pair with the same database file to keep saved subscriptions associated with the same push identity. If both keys are omitted, the backend generates a new pair per process. Startup rejects partial, invalid, or mismatched pairs. Changing the pair requires users to subscribe again with the new public key. [VAPID subscription restriction](https://www.rfc-editor.org/rfc/rfc8292.html#section-4)

In Settings, use **Reconnect notifications** if an existing browser subscription stops receiving reminders. Reconnect replaces the browser subscription and registers its replacement for the signed-in account. If your session has expired, sign in again before retrying.

## Verify a change

See [test commands and reports](REFERENCE.md#test-commands-and-reports). Native .NET and Jest suites do not need separately running apps. Playwright API/UI checks need the seeded backend and frontend. UI runs are headless by default; append `--headed` or `--debug` when debugging locally. Recovery cases remain explicitly deferred and are not evidence of recovery support.

## Troubleshooting

| Symptom | Check and action |
| --- | --- |
| A module exists but the frontend cannot resolve it after a branch switch | Stop only the frontend, select Node 24, restart its launcher. Preserve the backend if its data matters. |
| Login fails after restarting the backend | Old accounts/tokens are gone. Use the configured bootstrap admin; in Development, public fixtures require the explicit seed flag. Register and approve other accounts again. |
| Playwright stops before any test with `E2E preflight: ... (HTTP 401)` | Confirm the backend URL, fixture credentials and account active state. If the local host is unseeded or predates a fixture change, use `bash sh-scripts/run_backend_seeded.sh` only when discarding its in-memory data is intended. |
| Playwright stops before any test with `E2E preflight: backend is not reachable` | Start the seeded backend, or point `E2E_API_BASE_URL` at the running one. |
| Updated fixture credentials do not work on an existing host | Existing credentials are never overwritten. Use a fresh host when data loss is acceptable, or explicitly register/approve a new account. |
| API calls reach an unexpected backend | Inspect the frontend process's `REACT_APP_API_BASE_URL`, saved `.env`, and test URL overrides. Restart the frontend after changing its environment. |
| Browser executable is missing | Run the Chromium installation above using the same Node/Playwright installation and browser-cache environment used for execution. |
| No .NET tests appear in the editor | Open the full repo with C# Dev Kit and select `todo-backend/TodoBackend.slnx`; build/restore it. CLI verification uses the backend test runner. Editor settings are local and ignored. |
| Startup reports `BootstrapAdmin` validation | Supply both backend settings from secrets/environment. Production requires them; verify the username and password limits above. |
| Port 3000 or 8082 is occupied | Identify the owner before stopping anything. Preserve unrelated processes and remember the backend's data lifetime. |

Changing the frontend URL or API override does not reconfigure backend CORS: the current policy permits `http://localhost:3000` only. See [configuration](REFERENCE.md#configuration).


### Automatic local quality reporting

[The live quality dashboard](../quality-dashboard/README.md#automatic-updates-after-local-runs) collects script and configured Test Explorer runs separately from CI. Reload VS Code to apply the shared reporter/TRX settings, then keep the dashboard launcher/tab open for automatic refresh. Start older viewer processes once again to load the live behavior. Native TRX reports identify the selected tests but do not establish a tested Git revision; local coverage and full CI regression remain separate scopes.
