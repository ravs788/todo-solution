# C01 — Java backend migration baseline and contracts

**Date** — December 9, 2026
**Source revision** — `22bb371aad00f8edf2876595c44dbf4ccb4a2bb3` on `review-fixes-r2-r4-r6`
**Evidence boundary** — Contracts below come from source inspection. Runtime coverage and remaining checks are recorded separately.

**C18 archive note** — This is the original Java contract baseline, not the current setup guide. Java paths below are available through `git show archive/java-backend:<path>` at revision `68646e4`. The active C# API is on 8082; email recovery is disabled/deferred and its two legacy endpoints return 404 without changing credentials or approval status. See README for current operation.

## HTTP contract inventory

Paths are relative to the backend base URL. Java normally listens on port 8081. Capture framework-generated error bodies and exact response headers during each feature's compatibility checks.

Authentication rules are taken from SecurityConfig (archived `todo-backend/src/main/java/com/example/todobackend/config/SecurityConfig.java` at `68646e4`). With security enabled, Todo routes require authentication, both approval route groups require ADMIN, and unmatched routes are permitted by the filter chain. Push controllers independently require a current database user. The existing runtime verification in the review ledger observed `403` for anonymous protected requests. ASP.NET Core's normal `401` response needs explicit compatibility treatment.

| Method and path | Input | Successful response and effects | Rejected or boundary behavior |
|---|---|---|---|
| POST /api/auth/register | JSON `username`, `password` | 201 text; creates BCrypt user with USER role and PENDING status | Existing username gives 409 text. Additional malformed-input behavior needs capture. |
| POST /api/auth/login | JSON `username`, `password` | 200 raw JWT text | Invalid credentials or inactive account gives 401 text. |
| POST /api/auth/approve/{username} | ADMIN bearer token; username path | 200 text; sets ACTIVE | Missing user 404 text; user already outside PENDING gives 409 text. |
| POST /api/auth/reset-password | JSON `username`, `newPassword` | 200 text; changes hash and sets ACTIVE | Missing values 400; unknown user 404. This is the unsafe R1 recovery behavior. |
| POST /api/auth/forgot-password | JSON `username`, `newPassword` | 200 text; changes hash and preserves status | Missing values 400; unknown user 404. This also requires R1 correction. |
| GET /api/admin/pending-users | ADMIN bearer token | 200 JSON array of user summaries with PENDING status | Filter denies anonymous and regular users. |
| GET /api/admin/all-users | ADMIN bearer token | 200 JSON array of all user summaries | Filter denies anonymous and regular users. |
| POST /api/admin/approve-user/{id} | ADMIN token; long integer ID | 200 empty body; sets ACTIVE even when already active | Unknown user 404 empty body. This differs from username approval's conflict handling. |
| GET /api/todos | Bearer token | 200 JSON array scoped to current username, ordered by sortIndex ascending | No server pagination or filter query handling in this controller. Empty result is an array. |
| GET /api/todos/{id} | Bearer token; integer ID | 200 Todo JSON | Missing or foreign-owned ID gives 404 empty body. |
| POST /api/todos | Bearer token; Todo request JSON | 200 Todo JSON; assigns identity and next per-user sortIndex | Null or blank title gives 400 empty body; enum conversion failures need runtime capture. |
| PUT /api/todos/{id} | Bearer token; Todo request JSON | 200 updated Todo JSON | Missing or foreign-owned ID gives 404. Field update behavior is described below. |
| DELETE /api/todos/{id} | Bearer token; integer ID | 204 empty body | Missing or foreign-owned ID gives 404. |
| PUT /api/todos/reorder | Bearer token; JSON integer ID array | 200 full owned Todo array after updating supplied owned IDs | Null or empty list returns current order. Foreign and unknown IDs are ignored. Partial or duplicate IDs require the R5 decision. |
| GET /api/tags | Optional `search` query | 200 string array, at most ten matches | Missing or blank search gives empty array. Route is public under current filter rules. |
| GET /api/tags/suggest | Optional `search` query | Same as /api/tags | Same blank-input behavior. |
| POST /api/push/subscribe | Bearer token; endpoint and nested keys.p256dh / keys.auth | 200 JSON message; saves subscription | Missing user 401 JSON error; missing fields 400; caught failures 500. Duplicate user/endpoint is a successful no-op. |
| POST /api/push/unsubscribe | Bearer token; JSON endpoint | 200 JSON message; removes matching owned subscriptions | Missing user 401; missing endpoint 400. Missing subscription is a successful no-op. |
| GET /api/push/subscriptions | Bearer token | 200 serialized owned subscription array | Missing user 401 JSON error. Nested user serialization needs a safe DTO in C12. |
| GET /api/push/status | Bearer token | 200 JSON with boolean hasActiveSubscription | Missing user 401 JSON error. |
| GET /api/db-health | No authentication requirement | 200 text with database connection outcome | Connection failures are also returned as text with 200; internal exception text must be reviewed before release. |

Source controllers are Auth (archived `todo-backend/src/main/java/com/example/todobackend/controller/AuthController.java` at `68646e4`), Admin (archived `todo-backend/src/main/java/com/example/todobackend/controller/AdminController.java` at `68646e4`), Todos (archived `todo-backend/src/main/java/com/example/todobackend/controller/TodoController.java` at `68646e4`), Tags (archived `todo-backend/src/main/java/com/example/todobackend/controller/TagController.java` at `68646e4`), Push (archived `todo-backend/src/main/java/com/example/todobackend/controller/PushNotificationController.java` at `68646e4`), and database health (archived `todo-backend/src/main/java/com/example/todobackend/controller/DbHealthController.java` at `68646e4`).

## Payloads and field semantics

- User summaries contain `id`, `username`, `status`, and `role`. Preserve password omission.
- Todo request fields are `title`, nullable `completed`, `startDate`, `activityType`, `endDate`, string-array `tags`, `reminderAt`, and string `priority`.
- Todo responses serialize `id`, `title`, `completed`, `startDate`, `username`, `activityType`, `endDate`, `tags`, `reminderAt`, `reminderStatus`, `sortIndex`, and `priority`. Tags are objects with `id` and `name`. Tag-array order comes from a set and has no explicit contract.
- Priorities are HIGH, MEDIUM, LOW. Reminder states are PENDING and SENT. Java uppercases priority input before enum conversion. Invalid values have no explicit domain error handler.
- Creation defaults completed to false. Null or absent tags create an empty set. Tag names are trimmed and lowercased; blank and null names are skipped; lookup ignores case.
- Update preserves title, completed, activityType, endDate, and priority when their request value is null. It ignores startDate updates. Non-null tags replace the associations, and an empty array clears them.
- Update resets a supplied reminderAt to PENDING. A null or omitted reminderAt clears reminderAt and reminderStatus. This differs from the other partial-update fields.
- A transition to completed sets endDate to the server's local time unless an explicit endDate is supplied. Dates use Java LocalDateTime, with no timezone in the model. Capture actual JSON precision and deployment timezone before implementing conversions.
- Lists sort only by sortIndex. Existing nulls and tied values have provider-dependent ordering. Reorder is implemented through a fetch, in-memory index assignment, and saveAll without a service-level transaction.

Field evidence is in TodoRequest (archived `todo-backend/src/main/java/com/example/todobackend/dto/TodoRequest.java` at `68646e4`), Todo (archived `todo-backend/src/main/java/com/example/todobackend/model/Todo.java` at `68646e4`), and TodoService (archived `todo-backend/src/main/java/com/example/todobackend/service/TodoService.java` at `68646e4`).

## Authentication compatibility

- Login signs HS512 tokens with username as `sub`, uppercase `role` and `status`, plus issued-at and expiry. The string signing-key overload in Java must be characterized with synthetic fixtures before selecting equivalent C# key bytes.
- The filter reads the case-sensitive `Bearer ` prefix, validates the token, then reloads the user from the database. Current role and ACTIVE status determine the principal. A token's role claim alone does not grant Admin access.
- Invalid tokens and user reload failures are caught in the filter. The request continues without an authenticated principal.
- Passwords use Spring BCryptPasswordEncoder. C05 must prove hash prefix, cost, Unicode, and length compatibility before accepting real accounts.
- React reads `sub`, `role`, and `status` from the token and stores it under `jwtToken`. Preserve those names and the raw login response unless a coordinated contract change is recorded.
- Both configured database paths now enable JWT. Disabling security denies the Admin and auth approval groups.

See JwtTokenProvider (archived `todo-backend/src/main/java/com/example/todobackend/security/JwtTokenProvider.java` at `68646e4`), JWT filter (archived `todo-backend/src/main/java/com/example/todobackend/security/JwtAuthenticationFilter.java` at `68646e4`), user reload (archived `todo-backend/src/main/java/com/example/todobackend/security/CustomUserDetailsService.java` at `68646e4`), and [React AuthContext](../../todo-frontend/src/context/AuthContext.js).

## Source-level database mapping

These mappings describe Java annotations. They require reconciliation with an actual SQL Server schema export before C14 acceptance.

| Entity or relationship | Source mapping | Migration checks |
|---|---|---|
| User | app_user; long identity ID; username, password, status, role strings | Actual lengths, username uniqueness, case sensitivity, identity progression, BCrypt values |
| Todo | todo; integer identity ID; required title, completed, username | Ownership uses username string; inspect collation and update rules |
| Todo dates | startDate, endDate, reminderAt as LocalDateTime; DATETIME declarations | Physical names, precision, local timezone interpretation, nulls |
| Todo optional fields | activityType, sortIndex, string priority and reminderStatus | Legacy nulls, enum spellings, deterministic sorting |
| Tag | tag; integer identity ID; required unique name | Database uniqueness and case-insensitive lookup interaction |
| Todo tags | todo_tags with todo_id and tag_id join columns | Join keys, constraints, delete behavior, duplicate associations |
| Push subscription | push_subscription; long identity ID; required user_id relation; endpoint, p256dhKey, authKey | Actual column lengths, endpoint uniqueness, sensitive fields, foreign keys |

H2 is in-memory with create-drop. The base SQL Server configuration uses Hibernate update. Capture schema and migration history from the target environment before introducing EF migrations. Source model files live in model (archived `todo-backend/src/main/java/com/example/todobackend/model` at `68646e4`).

## Frontend and automation consumers

| Consumer | Dependency to preserve or coordinate |
|---|---|
| Login, Register, AuthContext | Text responses, raw token, JWT claims, PENDING/ACTIVE flow |
| AdminPanel | Password-free user summaries and ID-based approval |
| TodoForm, TodoList, command and history hooks | Todo objects, tags, date fields, CRUD and reorder effects; paging and undo/redo also live in React |
| RecoveryUnavailable | Active recovery routes explain deferral; U10 removed the unused older ForgotPassword/ResetPassword components. A future verified recovery flow needs a new contract. |
| pushService and service worker | Relative /api/push URLs, subscription keys, VAPID identity, notification payload |
| Development setup | React's configured API base URL and package.json proxy both target Java on 8081 |
| Jest, backend JUnit, Playwright API and UI suites | Reuse appropriate assertions, isolate stateful fixtures, verify actual test discovery |
| Shell and Windows runners, reusable CI | Keep Java default until C17; add C# explicitly during transition |

## Intentional changes and decisions

| Item | Current issue or decision | Required follow-through |
|---|---|---|
| R1 | Recovery changes passwords without proof and one route activates the user | C11 must define a verified delivery channel, token persistence and replay protection, and coordinated UI changes |
| R3 | Hard-coded seeded credentials and startup reset | C06 must scope demo seeding and externalize deployment secrets |
| R5 | Partial reorder can tie sort positions; React can reset paging | C10 must specify full or partial ordering, transactional writes, legacy ordering, and compatible UI activation |
| Push response | Subscription entity exposes its User relationship, whose getters include password | C12 must replace entity serialization with a safe DTO and verify consumers |
| Reminder delivery | Send errors are swallowed; worker can mark SENT after disabled or failed push | C13 must define persisted outcomes, retries, atomic claiming, and external delivery guarantees |
| Database health | Exception details and 200 on failure | Capture callers, then separate compatibility response from readiness diagnostics |
| Session continuity | Equivalent C# key interpretation and claim handling are unproven | Resolve in C05 through fixtures; document sign-in renewal if needed |
| SQL Server environment | Live schema, credentials, and a disposable validation database are unavailable in this chunk | Gate C14 and existing-data release acceptance; continue local development independently |
| Test gaps | R7–R9 record browser discovery, fixture isolation, and coverage limitations | Passing native suites do not establish all API, browser, or production-data behavior |

## Baseline verification

Ran the existing `bash sh-scripts/run_all_tests.sh` against an isolated copy of revision `22bb371` on December 9, 2026. Java sources and frontend package files matched the working tree. Used Java 21 and Maven 3.9.9 with the installed frontend dependencies. The copied scripts regenerated reports only in the isolated workspace.

| Suite | Result |
|---|---|
| Maven/JUnit | 115 discovered, 114 passed, 1 skipped, zero failures and errors; BUILD SUCCESS |
| Jest | 27 suites passed; 185 tests, 184 passed, 1 skipped |
| Shell runner | Completed with exit 0; both suite summaries checked independently |

The runner covers backend and frontend native tests. Playwright E2E was not executed in C01. No measured coverage, SQL Server, or live push result is claimed.

Local run evidence is in `/private/tmp/todo-c01.fAV7Xn/baseline-tests.log`, with Maven reports under `todo-backend/target/surefire-reports` and Jest output under `todo-frontend/test-results` within that copy. Temporary paths are local evidence and may be cleaned by the operating system.

## C01 exit and next work

C01 requires all controller routes, source-level mappings, consumers, and intentional changes to be inventoried, with native baseline results and environmental gaps recorded. Exact wire fixtures, C# compatibility proofs, live push delivery, and SQL Server schema validation belong to the affected later chunks.

C02 has added the C# solution, SDK pin, API host, and liveness endpoint on port 8082. C03 is next. Existing Java startup and application data remain the operational baseline.

### C# database-health compatibility checkpoint

C# now exposes anonymous `GET /api/db-health`. A successful database connection returns HTTP 200 with `Database connection is successful!`, matching the Java success contract. Failure returns HTTP 503 with a generic connection-failure message; private exception details are excluded. This is a deliberate failure-status difference from Java's HTTP 200 failure text. `/health/live` remains a separate liveness probe.
