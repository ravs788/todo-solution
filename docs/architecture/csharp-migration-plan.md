# Java to C# backend migration plan

**Prepared** — December 9, 2026
**Status** — C01–C10 and C12–C18 complete for the local repository. C11 email recovery remains deferred and disabled. Shared deployment/hosted acceptance remain unverified.
**Repository** — `todo-solution`
**Baseline** — Include the review and CI fixes through `22bb371` before implementation.

## Objective and scope

Replace the Spring Boot backend with an ASP.NET Core backend that supports the existing React application. Migrate authentication, registration and approval, Todo CRUD and ordering, tag suggestions, push subscriptions, reminders, and database health. Verify the API and data contracts at each checkpoint.

**Coexistence decision, December 9, 2026** — Keep Java and C# available side by side. Default switching and retirement were initially deferred. The user has now explicitly requested C17 and C18; the local scope decision below supersedes that deferral.

**Database decision, December 9, 2026** — The user selected SQLite in-memory only and removed SQL Server migration from scope. Every application restart creates an empty database. Existing Java data is outside the C# cutover. This decision supersedes the original existing-data migration assumptions.

The proposed deployment is one ASP.NET Core application with feature folders. The current Java backend already serves these features together. Keeping one application makes API comparison, transactions, startup, and rollback manageable during the language migration. Service extraction can be assessed after the replacement passes its acceptance checks.

## Proposed runtime and solution structure

Use .NET 10 LTS, ASP.NET Core 10, and EF Core 10. The support policy lists .NET 10 support through November 2028. Pin a supported SDK patch in `global.json` and align Microsoft runtime and EF packages on supported 10.x releases. Select exact package versions after restore, advisory, license, and compatibility checks. [Microsoft support policy](https://dotnet.microsoft.com/en-us/platform/support/policy)

```text
todo-solution/
├── todo-backend/                         # Java reference during migration
├── todo-backend-dotnet/
│   ├── TodoBackend.slnx
│   ├── global.json
│   ├── Directory.Packages.props
│   ├── src/TodoBackend.Api/
│   │   ├── Program.cs
│   │   ├── Features/
│   │   │   ├── Auth/
│   │   │   ├── Admin/
│   │   │   ├── Todos/
│   │   │   ├── Tags/
│   │   │   └── Push/
│   │   ├── Data/
│   │   │   ├── TodoDbContext.cs
│   │   │   ├── Entities/
│   │   │   └── Migrations/
│   │   ├── BackgroundServices/
│   │   └── appsettings.json
│   └── tests/TodoBackend.Tests/
│       ├── Unit/
│       ├── Integration/
│       └── Compatibility/
├── todo-frontend/
└── tests-e2e/
```

Feature controllers own HTTP mapping and response DTOs. Feature services own business operations. A scoped `TodoDbContext` owns persistence and transactions. Introduce interfaces where a boundary needs substitution, including password verification, push delivery, and time. Use explicit DTO mapping so database entities and password fields stay behind the API boundary.

## Solutions, libraries, and rationale

| Concern | Proposed solution or library | Rationale and adoption check |
|---|---|---|
| HTTP application | ASP.NET Core 10 controllers in `Microsoft.AspNetCore.App` | Closely maps the existing Spring controllers and supports explicit routes, validation, authentication, and response handling. Verify each endpoint against the contract inventory. |
| Persistence | `Microsoft.EntityFrameworkCore.Sqlite` 10.x | Provides relational constraints in the user-selected in-memory runtime. One named database per host with a lifetime anchor and separate scoped connections. |
| JWT validation | `Microsoft.AspNetCore.Authentication.JwtBearer` 10.x | Provides token validation and authorization integration. Configure claim mapping explicitly because React expects `sub`, `role`, and `status`. |
| JWT issuance | `System.IdentityModel.Tokens.Jwt` | Supports the existing HS512 token format. Confirm the Java library's treatment of the configured signing secret with synthetic cross-language fixtures before deciding session compatibility. |
| Password compatibility | `BCrypt.Net-Next`, candidate | Existing passwords use Spring's `BCryptPasswordEncoder`. Evaluate BCrypt verification for the actual stored prefixes, cost factors, Unicode inputs, and length boundaries. Select a pinned version only after the fixture checks pass. |
| Authorization | ASP.NET Core role and policy authorization | Express Admin access and account-status requirements centrally. Perform user ownership checks inside Todo and subscription operations. Verify current database roles where revocation or approval changes must take effect immediately. |
| JSON | `System.Text.Json` from .NET | Handles DTO serialization without an additional serializer. Explicitly configure camel case, string enums, null handling, and date representations to match React and Playwright expectations. |
| Validation and errors | DataAnnotations and ASP.NET Core exception handling | Built-in validation covers the current request shapes. Preserve captured legacy status codes and response bodies through endpoint-specific handling. Introduce error format changes only with client and test updates. |
| OpenAPI | `Microsoft.AspNetCore.OpenApi` 10.x | First-party document generation for the migrated endpoints. Compare generated routes and schemas with the inventory. A visual documentation UI can be selected if the existing Swagger workflow requires one. |
| Configuration | Built-in configuration, Options validation, environment variables, and User Secrets | Typed startup validation catches missing signing keys, connection strings, and VAPID settings. User Secrets supports local configuration. Shared deployments load credentials from their deployment configuration. |
| Logging and health | `ILogger`, JSON console logging, ASP.NET Core health checks | Provides request and worker diagnostics with framework support. Preserve `/api/db-health`; add separate liveness and readiness probes where needed. Redact tokens, passwords, and subscription secrets. |
| Reminder polling | `BackgroundService`, `PeriodicTimer`, `TimeProvider` | Fits the existing 30-second scan and supports cancellation, scoped database work, and deterministic clock tests. Validate retry and concurrency handling before activation. |
| Browser push | `WebPush`, candidate behind a push sender boundary | Offers VAPID-based browser push compatible with the existing service worker model. Package compatibility alone is insufficient. Verify payload encryption, subscription formats, VAPID audience, response handling, and browser delivery in a spike. |
| HTTP dependencies | `IHttpClientFactory` where supported by the selected push sender | Supports managed client lifetime, timeouts, and cancellation. Validate that retry behavior respects delivery semantics. |
| C# tests | xUnit v3, compatible SDK/adapter packages, built-in assertions | Supports focused unit and integration tests. Confirm the chosen runner and CI report compatibility during scaffolding. Use test doubles only at external boundaries. |
| ASP.NET integration tests | `Microsoft.AspNetCore.Mvc.Testing` 10.x and `WebApplicationFactory` | Exercises real HTTP binding, serialization, middleware, authentication, and persistence configuration in process. Use per-test relational databases. |
| C# coverage | Compatible `coverlet.collector` with the chosen VSTest configuration | Produces CI coverage artifacts. Verify runner compatibility before pinning. Keep coverage tied to a revision and executed suite. |
| UI and API regression | Existing Jest and Playwright suites | Reuses the application's existing behavior checks. Run Playwright headed under the user's execution preference and close run-owned browsers after execution. |

Microsoft documents SQL Server and SQLite providers for EF Core and requires provider compatibility with the chosen EF major. SQLite has provider-specific query and migration limitations. [EF providers](https://learn.microsoft.com/en-us/ef/core/providers/) · [SQLite limitations](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/limitations) · [Multiple-provider migrations](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/providers)

The authentication and API choices use Microsoft's documented JWT bearer, OpenAPI, and integration-test support. The BCrypt and push choices are candidates requiring repository-specific verification. [JWT bearer authentication](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/configure-jwt-bearer-authentication?view=aspnetcore-10.0) · [OpenAPI](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0) · [Integration testing](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) · [BCrypt.Net-Next](https://www.nuget.org/packages/BCrypt.Net-Next) · [WebPush](https://www.nuget.org/packages/WebPush)

## API and behavior inventory

Record method, route, authentication, request and response schema, content type, status codes, null handling, validation, and database effects for every endpoint. Capture representative successful and rejected requests with disposable fixtures.

| Area | Existing surface | Compatibility concerns |
|---|---|---|
| Authentication | `/api/auth/login`, `/register`, `/approve/{username}`, `/reset-password`, `/forgot-password` | Login currently returns a raw token string. Registration starts as `PENDING`. Preserve token claim names and verify BCrypt compatibility. Recovery requires an intentional security correction under R1. |
| Administration | `/api/admin/pending-users`, `/all-users`, `/approve-user/{id}` | Preserve both approval entry points and password-free summaries. Verify anonymous, regular-user, and Admin behavior under R2. |
| Todos | `/api/todos`, `/{id}`, `/reorder` | Preserve IDs, ownership, tags, priority, reminders, updates, ordering, and actual response shapes. Capture partial reorder behavior and define the R5 correction explicitly. |
| Tags | `/api/tags`, `/api/tags/suggest` | Verify suggestion parameters, matching rules, user scope, and response ordering. |
| Push | `/api/push/subscribe`, `/unsubscribe`, `/subscriptions`, `/status` | Preserve subscription keys, endpoint handling, ownership, VAPID identity, and service worker payloads. |
| Database health | `/api/db-health` | Preserve the existing consumer-facing response and inspect readiness independently. |
| Frontend history | React command and history hooks | Exercise undo and redo through the migrated CRUD operations. Inventory which effects live in React before assigning backend work. |

## Data lifetime and authentication compatibility

1. Each C# host owns a named SQLite in-memory database. A singleton anchor connection holds its lifetime; each scoped DbContext opens a separate connection to that host's database.
2. Create the schema at startup with EnsureCreated. Closing the host removes all users, todos, tags, subscriptions, and reminder state. File persistence and SQL Server migration are outside scope.
3. Preserve source-level field types and relationships for API compatibility. Existing Java data remains in Java's database and is not imported during C# cutover.
4. Verify Java BCrypt and JWT behavior with synthetic fixtures. Preserve claim names, role enforcement, and approval rules. With fresh in-memory accounts, old sessions require sign-in and accounts must be recreated.
5. Round-trip local dates, nullable fields, enum strings, identifiers, and join rows. Exercise constraints and transactions on SQLite.
6. Rehearse backend selection and reminder handover. Returning to Java restores access to its own data. Writes made only to C# memory cannot be recovered after that host stops.

## Incremental work queue

Work through these chunks in order. Each chunk is a separate implementation and verification checkpoint that can be reviewed and committed independently. Record its outcome in the review ledger before starting the next dependent chunk.

**Current position** — C17 defaults to C# and C18 has retired Java/Maven from the active tree. C11 is deferred. Archive revision `68646e4` retains coexistence history.

### Historical coexistence constraints (C01–C16; superseded by C17/C18)

- Keep the current Java backend and React application usable throughout development. Existing startup commands select Java until the explicit cutover.
- Add C# under its own directory and launch it explicitly on port 8082. Keep the existing Java port 8081 available for normal use.
- Give each C# host its own SQLite in-memory database and use disposable fixtures. Java continues to use its existing database.
- Add C# CI checks alongside existing checks. Verify that the current workflow callers, scripts, and report publication continue to work when touching shared configuration.
- Run React against the C# candidate through an explicit test configuration. Update both the direct API URL and development proxy for that test process.
- Keep Java as the behavior reference. Record deliberate fixes to known defects with their affected contracts, callers, and acceptance checks.
- Advance a chunk when its checks pass. Record environmental blockers against the affected checks and continue independent work where possible. Recovery is excluded from the C# preview while C11 is deferred. SQL Server verification is outside scope.
- Preserve user data, local changes, and existing reports during verification. Use disposable fixtures and close only test-owned browser sessions.
- Default-backend changes and Java removal are separate steps after regression and rollback rehearsal. Confirm the target environment and migration window before applying changes to shared data.

### Chunks and completion checks

**Last updated** — December 9, 2026
**Progress** — 17 of 18 chunks complete for the local repository. Only C11 is deferred. Shared-release verification remains separate.

Update each row as work advances. Use **Planned**, **In progress**, **Verification pending**, **Blocked**, or **Complete**. Mark a chunk Complete after its acceptance checks pass and link its evidence in the review ledger. A future dependency alone keeps a chunk Planned.

The dependency column names the preceding deliverables required to start the work.

| Chunk | Status | Scope and deliverable | Depends on | Completion and existing-solution check |
|---|---|---|---|---|
| C01 | [Complete](../REVIEW.md#c01-migration-baseline--december-9-2026) | Establish the migration branch and baseline. Inventory API routes, consumers, status codes, JSON, authentication, and current data mappings. | Planning | A contract matrix and baseline results identify current behavior, known defects, and missing evidence. No runtime behavior changes. |
| C02 | [Complete](../REVIEW.md#c02-c-foundation--december-9-2026) | Add the .NET solution, API project, SDK pin, and basic liveness endpoint. | C01 | Restore, build, and explicit startup on 8082 pass. Existing Java startup still works on 8081. |
| C03 | [Complete](../REVIEW.md#c03-c-foundation-services--december-9-2026) | Add typed configuration, logging, exception handling, OpenAPI, and the C# test project. | C02 | Invalid required settings fail with useful diagnostics. A basic HTTP integration check passes. Public contract differences are recorded. |
| C04 | [Complete](../REVIEW.md#c04-local-relational-persistence--december-9-2026) | Implement EF mappings and local SQLite persistence for users, todos, tags, joins, and subscriptions. | C03 | Relational round trips preserve IDs, nulls, enums, dates, and relationships in disposable storage. Java data is untouched. |
| C05 | Complete | Implement and verify BCrypt and JWT compatibility. | C03 | Synthetic Java fixtures prove password verification and signing-key interpretation. Claim mapping, expiry, and the session-continuity decision are recorded. |
| C06 | Complete | Implement registration and login with account-state rules and local-only demo seeding. | C04, C05 | Approved login, rejected credentials, pending accounts, duplicate users, and React claim consumption pass. R3 handling is documented. |
| C07 | Complete | Implement Admin user lists, both approval routes, and role enforcement. | C06 | Anonymous and regular-user calls are denied. Admin lists omit passwords and approval persists. Compare against R2 acceptance criteria. |
| C08 | Complete | Implement owner-scoped Todo CRUD and field serialization. | C06 | Create, read, update, delete, rejected inputs, and cross-user access pass. React CRUD works with explicit C# configuration. |
| C09 | Complete | Implement tag suggestions and Todo tag associations. | C08 | Matching, ordering, association updates, and applicable user scoping match the approved contracts. Existing tag UI scenarios pass. |
| C10 | Complete | Implement reordering and validate frontend undo/redo. Resolve R5 through an explicit ordering contract. | C08, C09 | Atomic reorders, legacy ordering, page-two behavior, reload persistence, and undo/redo pass. Any React fix also passes against Java or is activated with the C# rollout. |
| C11 | Deferred by user | Implement secure recovery, including the delivery-channel decision, token storage, and coordinated React changes. | C06 | Invalid, expired, and reused tokens cannot change credentials. Successful recovery preserves approval status. Shared release remains gated until R1 acceptance passes. |
| C12 | Complete | Complete the WebPush spike and migrate subscription endpoints. | C06 | VAPID and payload compatibility, ownership, subscribe, unsubscribe, and expired-endpoint handling pass with disposable subscriptions. Java delivery remains active for normal use. |
| C13 | Complete | Add reminder polling, persisted claims, retry rules, and shutdown handling. | C08, C12 | Due/future reminders, failures, restart, and competing-worker behavior pass in isolation. A test browser receives a reminder. Delivery guarantees are recorded. |
| C14 | Complete | Verify in-memory reset, isolation, and data lifetime through the final feature set. | C04, C10, C13; C11 deferred | Restart and host-isolation scenarios pass. User-facing data-loss behavior is documented. |
| C15 | Complete — hosted CI pending | Add selectable C# launch/test scripts and additive CI jobs. Reuse existing React and Playwright suites for the candidate. | Active C07–C14; C11 deferred | Existing Java commands and checks pass. Explicit C# commands work. Both backends have accurately attributed reports and critical regression evidence. |
| C16 | Complete — local preview rehearsal | Rehearse cutover and rollback with the final candidate and separate backend data stores. No C# database copy is possible for memory-only storage. | C15 | Backend and reminder handover and Java fallback are exercised. Memory-only data loss is explicitly accepted. |
| C17 | Complete — local development | Switch local defaults and verify acceptance with C11 disabled. | C16; user-requested local scope | Default launchers, frontend URL/proxy, tests and CI select C#. Native/Jest and headed primary acceptance pass. No shared-deployment claim. |
| C18 | Complete — active source retired | Remove Java/Maven and obsolete launch/CI/deployment configuration. | C17; user-requested retirement | Git archive preserves coexistence source; default .NET/Jest and headed viewport checks pass. CI/Windows target execution remains unverified. |

C01 and C02 were completed on December 9, 2026 and committed in `c778711`. C01 records the API and data inventory with 114 passing backend tests and 184 passing frontend tests, one skip per suite. C02 records a clean .NET build and headed verification of the C# liveness response alongside the Java database health response.

C05 can follow C03 while persistence is being developed. C11 and C12 can be scheduled after C06 when their prerequisites are available. Keep a single active implementation chunk by default so each change remains easy to review.

C15 owns the final script and CI integration. Small C# build checks may be added earlier when a chunk needs CI verification, provided the existing Java workflow remains functional.

### Per-chunk test migration

Migrate Java tests at the corresponding DTO, model, security, service, controller, and integration layers as each feature is implemented. The [test migration matrix](csharp-test-migration.md) tracks the source suites and C# replacements. Record intentional differences and scenario-level gaps before marking a milestone complete. Retain the Java suites during coexistence.

### Per-chunk handoff

For each chunk, record the following in the review ledger.

- Status, scope, changed files, dependencies, and commit.
- Contract changes, including deliberate fixes and their review IDs.
- Checks run, results, environment, and any reused evidence.
- Evidence that affected Java and React paths still work.
- Remaining checks, blockers, and rollback or removal steps.

If a chunk introduces a regression in the existing solution, correct or revert that chunk before advancing dependent work. Release gates require runtime and data evidence for the affected target environment.

## Implementation checkpoints

### 1. Baseline and contracts

- Create a dedicated migration branch that includes the reviewed fixes through `22bb371`.
- Inventory the source, schema, React consumers, API tests, and open review findings. Record the contract matrix and intentional behavior changes.
- Capture baseline suite results with revision and environment. The earlier 114 backend and 184 frontend passes are historical reference evidence and require revalidation when the relevant baseline changes.
- Complete when every route has a contract and the recovery-delivery dependency is recorded with its required gate.

### 2. C# foundation and persistence

- Create the proposed solution, API project, test project, SDK pin, package pins, and reproducible restore setup.
- Add typed configuration, database selection, explicit mappings, health checks, exception handling, logging, OpenAPI, and development settings.
- Run Java on 8081 and the C# candidate on 8082 during comparison, each against isolated data. Configure React's direct API URL and its development proxy together when switching a test run.
- Complete when restore, build, startup, health, and basic persistence pass for local storage, with host isolation and restart reset demonstrated.

### 3. Authentication and administration

- Implement register, login, both approvals, authorization policies, and safe response DTOs.
- Add the cross-language password and token fixtures and route-level permission checks.
- Resolve R1 recovery with verified, expiring, single-use recovery tokens and a defined delivery channel before shared release. The current schema needs recovery-token storage and the React flow needs an intentional contract update. Resolve R3 with explicit local demo seeding and deployment-provided secrets.
- Complete when registration through approval and login works from React, unauthorized Admin calls fail, and responses omit credentials. Record any deliberate status-code differences from Java.

### 4. Todos, tags, ordering, and history

- Port CRUD and tag queries with owner-scoped database operations and explicit request and response DTOs.
- Port date, priority, completion, and reminder fields. Validate changes against SQLite in-memory.
- Address R5 with a documented reorder contract, atomic updates, deterministic ordering for legacy rows, and page-preserving React behavior.
- Complete when API comparisons and headed browser scenarios cover CRUD, cross-user isolation, tags, reordering, reload persistence, and undo/redo.

### 5. Push and reminder processing

- Complete the WebPush compatibility spike before adopting it. Preserve the VAPID public identity if subscriptions are to survive cutover.
- Implement subscription lifecycle and a 30-second cancellable scan with persisted delivery state. Claim due work atomically and define bounded retries and expired-subscription removal.
- Document the delivery guarantee. Database state and external push delivery cannot share one transaction, so a crash can cause retries and duplicate notifications. Use a stable reminder identifier for client deduplication where required.
- Keep one active reminder processor during migration. Complete when due, future, failed, restarted, and competing-worker cases have verified outcomes and a real browser receives a test notification.

### 6. In-memory lifecycle verification

- Rehearse restart and independent-host behavior with the final entities and feature flows.
- Confirm all data resets and no SQLite files are created. Verify the documentation states this behavior.
- Complete when lifecycle checks pass through the final candidate and returning to Java uses Java's independent data.

### 7. Scripts, CI, cutover, and retirement

- Add selectable backend launchers and test commands to the existing shell and Windows scripts during transition. Ensure each runner propagates failures and distinguishes skipped prerequisites from passes.
- Add .NET SDK setup, restore, build, native tests, and report publication to CI. Keep Java checks active while it remains the fallback. Verify the runner and package versions together, including the Ubuntu 24.04 Playwright pin.
- Update all relevant API URLs, proxy targets, readiness checks, README instructions, ignore rules, and artifact paths. Restore the chosen default backend to port 8081 at cutover.
- Stop writes, pause Java reminders, switch the backend to a fresh C# memory database, recreate the necessary accounts through the agreed flow, and run acceptance checks. Resume reminders under the chosen processor.
- Roll back on failed login, ownership or role checks, data reconciliation, or critical CRUD behavior. Switch back to Java and its existing database. Record that C# memory-only writes disappear when the C# host stops.
- Complete when acceptance passes in CI and the target environment. Retire the Java code and Maven setup after the rollback window is explicitly closed.

## Verification and execution

| Layer | Required evidence |
|---|---|
| Build and restore | Pinned SDK and package restore succeed on developer and CI platforms. |
| Unit | Business rules, hashing fixtures, token handling, mapping, validation, ordering, and reminder decisions. |
| HTTP integration | Real middleware, serialization, role enforcement, ownership, and database operations through `WebApplicationFactory`. |
| Database | Constraint, lifecycle, query, and transaction checks execute against SQLite in-memory. |
| Contract comparison | Successful and rejected requests preserve approved status, content type, payload, and side effects. |
| React | Jest suite passes and frontend actions use the expected claims, URLs, and response formats. |
| Browser | Headed Playwright verifies approval, login, CRUD, tags, ordering, undo/redo, and push where supported. |
| Recovery | Backend selection rollback, reminder handover, and loss of memory-only writes have a rehearsed procedure. |

Use existing test evidence only when the code, assertions, and relevant environment still match. Headed Playwright remains the browser execution method. The user authorized Maven and Jest execution through the shell runner in this session. The user also authorized native .NET test execution for the migration during C03. Browser checks continue to use headed Playwright CLI.

For each checkpoint, record the files changed, contracts affected, checks executed, pending environment checks, and rollback implications. Follow the repository's required review skills before commits and update the review ledger with the outcomes.

## Decisions and dependencies before implementation

| Decision | Proposed starting point | Resolution gate |
|---|---|---|
| Deployment architecture | One ASP.NET Core application with feature folders | Confirm in the foundation checkpoint before creating project boundaries. |
| Runtime | .NET 10 LTS | Verify installed SDK and compatible package versions during restore. |
| Local storage | SQLite in-memory only, user selected | No disk persistence or SQL Server adoption in the migration. |
| Database runtime | SQLite in-memory only, user selected | Host lifetime, restart reset, and independent request connections verified before feature rollout. |
| Session continuity | Preserve Java-issued tokens if signing compatibility is demonstrated | Resolve using synthetic fixtures before authentication cutover. |
| Recovery delivery | A verified user channel with short-lived single-use tokens | Select a channel and required user-data changes before releasing recovery. |
| Push library | WebPush candidate | Pass the VAPID and browser delivery spike before adoption. |
| Exact dependency versions | Stable compatible versions pinned at scaffolding | Complete package advisory, license, restore, and runner compatibility checks. |

Begin with C01, the baseline and contract inventory. Complete C02 as the first independently runnable C# deliverable. Use the chunk queue to track implementation and the broader checkpoints to assess release readiness.

## C16 local preview cutover and rollback procedure

The December 9 rehearsal passed Java → C# → Java using disposable fixtures and the real React frontend on port 3000. The Java host stayed alive across switches so its H2 memory data survived. C# writes remained in its separate SQLite memory database. No database import or copy occurred. The frontend was restored to C# afterwards. These are local preview results; they do not release C17 or retire Java.

1. Keep the saved frontend configuration and Java code available. Before using a new Java standby, set `APP_REMINDERS_ENABLED=false` when launching it. The new opt-out removes the scheduled bean; its missing-setting default remains enabled.
2. Start a fresh C# preview with the explicit development seed option. Choose its `Reminders__Enabled` setting before creating data. Changing either host's startup settings requires a restart; restarting an in-memory host loses that host's data. Existing production Java hosts need a separately verified data-preserving pause/restore procedure before shared cutover.
3. Stop frontend writes for the switch. Start the frontend with `REACT_APP_API_BASE_URL` pointing to the selected host; this sets both direct API calls and its development proxy. Reload clients and sign in again. Do not carry tokens or browser push subscriptions across host lifetimes.
4. Verify health, login, role/ownership checks, CRUD, tags, ordering/history, and the selected reminder processor. Keep only the intended processor active for the candidate workload. Java reminder opt-out was exercised here; existing C13 tests and headed receipt remain the transport evidence. This rehearsal did not send a new external reminder.
5. Roll back on authentication, ownership, missing/incorrect data, or critical CRUD failure: point the frontend back to the still-running Java host and sign in again. It has its own data, not the C# changes. If Java used H2 memory, stopping it invalidates this data-preserving rollback path. Stopping C# permanently loses its current memory writes, signing identities and subscriptions.

The opt-in rehearsal uses a unique short fixture ID shared across its three phases. Each invocation creates its own headed browser and closes it on completion. Phase one and rollback require the frontend to target Java; the middle phase requires C#. Keep both backend processes alive until the final phase. The rollback phase removes only its owned C# witness; a disposable Java rehearsal host can be stopped afterwards.

```sh
# Phase one, with frontend -> Java8081:
E2E_REHEARSAL_ID=unique-run E2E_REHEARSAL_PHASE=java-start PW_BROWSER_CHANNEL=chrome \
  bash sh-scripts/run_playwright_tests.sh java --config playwright.rehearsal.config.ts
# Restart only frontend with REACT_APP_API_BASE_URL=http://localhost:8082, then:
E2E_REHEARSAL_ID=unique-run E2E_REHEARSAL_PHASE=csharp PW_BROWSER_CHANNEL=chrome \
  bash sh-scripts/run_playwright_tests.sh csharp --config playwright.rehearsal.config.ts
# Restart only frontend targeting Java8081, then:
E2E_REHEARSAL_ID=unique-run E2E_REHEARSAL_PHASE=java-rollback PW_BROWSER_CHANNEL=chrome \
  bash sh-scripts/run_playwright_tests.sh java --config playwright.rehearsal.config.ts
```

### Remaining release gates (C11, C17, C18)

C11 email recovery remains deferred, reaffirmed after considering Gmail. No SMTP code, credentials or email delivery were added. When resumed, the user wants an editable configuration recipient; any development shared-inbox override must be rejected outside Development. Shared release still requires a verified recipient channel and expiring single-use recovery tokens.

C17 requires that recovery gate, successful hosted CI for both backends, target deployment/window decisions, and final acceptance with the target data/notification configuration. Its default/port switch has not been applied. C18 follows C17, explicit closure of the rollback window, and a reviewable removal change covering Java/Maven/jobs/docs. Java must remain available until those conditions hold. Local preview readiness is not permission to discard the fallback.

## C17/C18 local scope decision · December 9, 2026

The user explicitly requested finishing C17/C18 while keeping C11 deferred. These milestones now mean the local repository default switch and source retirement, not a shared or production deployment. Local C17 acceptance excludes recovery: the login action is disabled and direct recovery URLs show an unavailable page; legacy recovery cases report deferred rather than expecting unsafe password resets. Hosted CI and shared-deployment acceptance remain unverified and must not be represented as passed. This decision supersedes earlier instructions to block all local default/removal work on C11.

C# keeps port 8082, already validated by the frontend and tests. Java port 8081 is not repurposed. Generic Bash/Windows backend and test commands, saved frontend direct API and proxy, default test targeting, and PR/merge CI now select C#. Explicit Java commands remain for the C17 snapshot only. C18 will retain `68646e4` as the complete coexistence rollback revision before removing Java from the active tree. Git history is the rollback mechanism after retirement; stopping a memory host still loses its data.

## C18 repository retirement result

C17 is committed as `7fc7193`. C18 removes the Java backend and tests, Maven POM, Java/SQL Server launchers, the Java Azure runtime template, coexistence-only browser rehearsal code, and the duplicate preview workflow. The existing PR/merge reusable job now runs C#/React. Backend/API configuration accepts C# only; requesting Java fails with a restoration hint instead of silently selecting another backend. The C# solution remains in `todo-backend-dotnet/TodoBackend.slnx` and the backend stays on 8082.

Java source and its complete test suite remain in Git at `archive/java-backend` (`68646e4`). Ignored local Java reports, build output and logs were preserved at `/private/tmp/todo-java-retired-artifacts-20261209`. To inspect the old source without replacing the active checkout, use `git worktree add ../todo-java-reference archive/java-backend`. Historical paths in this plan and baseline contracts refer to that archived revision; earlier coexistence/release-gate sections describe their original phase and are superseded by the C17/C18 local scope decision.

Current setup and test instructions are in the root README. Historical Java/Azure proposals are labeled non-operational. C11 is still deferred: no SMTP setup or email delivery was added, recovery UI is disabled, and HTTP boundary tests verify that old recovery requests cannot mutate credentials or approve a pending user. Local cutover/retirement do not establish hosted CI or a production release.
