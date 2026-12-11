# Architecture

[Documentation](README.md) · [Configuration](REFERENCE.md)

## Components and request flow

```mermaid
flowchart LR
  Browser[React browser client] --> API[ASP.NET Core API]
  API --> Auth[Bearer validation and account lookup]
  API --> Features[Todo, tag, approval and push features]
  Features --> DB[(SQLite)]
  Worker[Reminder worker] --> DB
  Worker --> Push[WebPush provider]
  Push --> SW[Browser service worker]
```

[React](../todo-frontend/README.md) uses React Router 7 for client navigation and Vite 8 for development/production bundling, feature components for forms/lists/administration and hooks for command history and push behavior. It remains a client-rendered SPA; standalone Jest 30 tests use Babel/jsdom. Its saved development API target and proxy point to port 8082. Environment changes require restarting the frontend process. For a combined deployment, the C# host optionally serves the React bundle from `wwwroot`; extensionless client routes fall back to `index.html`, while API/health/OpenAPI namespaces and missing assets retain server behavior. The [publish script](../sh-scripts/publish_spa.sh) builds same-origin API URLs into the frontend and packages both components. See [publishing](GETTING_STARTED.md#publish-the-spa-and-api-together).

[The backend](../todo-backend/README.md) is one .NET solution containing an ASP.NET Core API and an xUnit test project. [Program.cs](../todo-backend/src/TodoBackend.Api/Program.cs) wires feature services, authentication, database lifetime and the reminder worker. Controllers under `Features/` expose HTTP boundaries; TodoService and SubscriptionService contain data operations. API DTOs avoid returning stored password hashes or push key material.

## Authentication and authorization

Registration stores a BCrypt password hash and creates a pending USER. An ADMIN approves the account. Login requires ACTIVE status and returns a signed JWT with a 30-minute lifetime. The frontend stores it in localStorage and sends a bearer header. The auth provider observes token changes across tabs and remounts the workspace, clearing history, in-app notifications and view state from the previous session.

Each protected request validates the token and reloads the account's current role/status from the database. Todo reads/writes/reorders and push subscriptions use the authenticated owner. Administration requires the ADMIN role. A successful login does not bypass later account status or ownership checks. Password recovery is deferred; see [security boundaries](SECURITY.md).

## Database and application lifetime

By default each host generates a named SQLite in-memory database and a singleton anchor connection keeps it alive. Scoped DbContexts open separate connections. Development and single-host Production can opt into a SQLite file at an absolute `Database:FilePath`. File mode uses scoped connections and applies EF Core migrations. A SQLite header marker separates Development and Production files. Development can adopt an older file matching the initial migration. Production starts with a new file or reopens one already initialized in Production. [Production storage configuration](GETTING_STARTED.md#configure-single-host-production-storage)

Stopping the host discards its in-memory data and generated signing keys. A deployment with a configured JWT signing key and persisted accounts can accept unexpired sessions after restart. A configured VAPID pair also preserves the push identity across restarts. Tests use independent in-memory hosts by default. Development public fixtures are seeded only when both the Development environment and explicit opt-in flag are present. The account definitions are embedded from the root shared JSON during the build. Before optional public fixtures, configured bootstrap creates an ACTIVE ADMIN when absent. Production requires the BootstrapAdmin credentials at startup; outside Production they are optional together. The new admin stores a BCrypt hash. Existing ACTIVE ADMIN credentials are preserved, and role/status conflicts stop bootstrap instead of modifying an account. Each fresh in-memory host recreates its configured admin, not its previous users or Todos.

## Editing, order and history

Concurrent edits to the same task use last-save-wins for submitted fields. If two sessions load the same task, a later successful save can overwrite an earlier value with a stale value from its form.

Todo CRUD supports activity type, completion, priority, tags and reminders. Reordering submits the owner's full ID order and persists positions transactionally. The React command/history context coordinates delete undo/redo with API calls across routes; create/edit forms save directly. Full reload/logout clears executable history. History is client state rather than a durable backend audit log. Read [the undo/redo design](architecture/undo-redo-design.md) for the implementation approach and migration notes for historical changes.

The Todo list queues refreshes during inline deletion or reorder saves. A list response cannot replace a newer command update, and a failed reorder only restores its old snapshot if no command has changed the list since the save started.

## Reminders and WebPush

The hosted worker wakes every 30 seconds and resolves a scoped processor. It selects due Todos for ACTIVE owners with subscriptions, processes at most 100 per scan and serializes scans within a host. A send attempt visits the owner's subscriptions. An expired result removes a subscription only if its stored keys still match the keys used for that send. Re-registering the same endpoint for the same owner updates the stored keys in place. Retryable outcomes remain eligible with backoff, up to three attempts. Editing a reminder changes its version so stale send results cannot overwrite a newer reminder's state.

A successful provider response marks the reminder sent; it does not prove a person saw a notification. A crash between external delivery and recording success can duplicate delivery. Browser notifications show a generic message, with a tag for service-worker replacement. Settings checks whether the current account owns the browser's endpoint. Explicitly enabling notifications can transfer an existing endpoint when the browser supplies its current keys. Disabling removes the account registration while retaining the reusable browser subscription. The task list can show a due reminder once per task revision in a session when that browser has no active push registration for the account. To preserve browser subscriptions across restarts, keep both the database and VAPID identity. `Reminders__Enabled=false` disables backend polling; no email sender exists.

## Verification boundaries

Native tests cover feature/data/HTTP/lifetime behavior using isolated hosts and a controlled push sender. Jest checks React behavior. Playwright checks the running application through API/UI projects. The local viewport projects use Chromium emulation, not physical mobile devices. CI runs smoke on PRs and primary API/UI acceptance on main; historical hosted smoke success does not establish current unpushed CI success. See the [reference](REFERENCE.md) and [review ledger](REVIEW.md).
