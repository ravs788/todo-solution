# Small app, real engineering — Part 4: Rewriting the backend from Java to C# without touching the frontend

*Previously: the app had features, unit tests, API tests, browser tests and a working pipeline. This post covers the biggest change in the project: replacing the whole Spring Boot backend with ASP.NET Core, while the React frontend kept working against the same API.*

## Why rewrite a working backend?

Rewrites have a bad reputation, and mostly they deserve it. The usual failure is the "big bang": stop everything, rebuild from scratch, and discover months later that the new system doesn't quite do what the old one did.

This rewrite had a learning goal — moving the backend to C# and .NET — but I wanted to do it the way a careful team would do it on a real product. That meant three rules:

1. **The frontend must not notice.** The API is the contract. If React needs changes just to keep working, the rewrite has failed. Any deliberate frontend fix has to work against both backends.
2. **Small, verified steps.** Every step is checked before the next one starts, and each can be reviewed and committed on its own.
3. **The old system stays available** until the new one has proved itself.

## Start with the contract, not the code

Before writing any C#, I wrote down what the existing backend actually did. Not what it was supposed to do: what it did. For every endpoint, the inventory recorded:

- the method and route
- who may call it
- the request and response shapes, including how nulls and dates are written
- status codes for success and for each kind of rejection
- what changes in the database

```mermaid
flowchart LR
    subgraph Contract[The API contract]
        direction TB
        A["/api/auth<br/>login · register · approve"]
        B["/api/admin<br/>pending and all users"]
        C["/api/todos<br/>CRUD · reorder"]
        D["/api/tags<br/>suggestions"]
        E["/api/push<br/>subscribe · status"]
    end
    React[React app<br/>unchanged] --> Contract
    Tests[Jest · Playwright API and UI tests<br/>unchanged] --> Contract
    Contract --> Java[Spring Boot<br/>the reference]
    Contract --> CS[ASP.NET Core<br/>the candidate]
%% alt: The API contract sits in the middle: the unchanged React app and the unchanged Jest and Playwright tests call it, and both the Spring Boot reference and the ASP.NET Core candidate implement it.
```

*Everything above the contract stays the same. Everything below it can be swapped.*

The inventory also surfaced known defects in the old backend. Each one got an explicit decision: keep the behaviour for compatibility, or fix it on purpose and update the callers and tests at the same time. A silent behaviour change during a rewrite is the hardest kind of bug to find later.

## Eighteen checkpoints

The work was split into 18 numbered checkpoints, C01 to C18. Each had a scope, its dependencies, and a completion check that had to pass before it counted as done.

```mermaid
flowchart LR
    subgraph F[Foundation]
        direction TB
        c1[C01 Contract inventory] --> c2[C02 Solution and health check]
        c2 --> c3[C03 Config, errors, OpenAPI, test project]
        c3 --> c4[C04 EF Core and SQLite]
    end
    subgraph A[Accounts]
        direction TB
        c5[C05 BCrypt and JWT compatibility] --> c6[C06 Register and login]
        c6 --> c7[C07 Admin and approvals]
    end
    subgraph T[Tasks]
        direction TB
        c8[C08 Todo CRUD] --> c9[C09 Tags]
        c9 --> c10[C10 Atomic reorder]
    end
    subgraph P[Push]
        direction TB
        c12[C12 Push subscriptions] --> c13[C13 Reminders with retries]
    end
    subgraph R[Release]
        direction TB
        c14[C14 Data lifetime checks] --> c15[C15 Scripts and CI]
        c15 --> c16[C16 Switch and roll back rehearsal]
        c16 --> c17[C17 Make C# the default]
        c17 --> c18[C18 Retire Java]
    end
    F --> A --> T --> P --> R
    c11[C11 Password recovery<br/>deliberately deferred]
    style c11 fill:#fff1c1,stroke:#b08900,stroke-dasharray: 4 3
%% alt: Eighteen checkpoints in five groups: foundation (C01 to C04), accounts (C05 to C07), tasks (C08 to C10), push (C12 and C13) and release (C14 to C18). C11, password recovery, is shown separately as deliberately deferred.
```

Each checkpoint also had a hand-off record: what changed, which contracts it touched, which tests ran and what they showed, and what was still unverified. That record made it possible to pick the work up at any point and know exactly where it stood.

## Key decisions

### One application, organised by feature

The new backend is a single ASP.NET Core application with a folder per feature: authentication, administration, Todos, tags and push. Controllers handle HTTP, services hold the business operations, and a scoped database context owns persistence and transactions.

Splitting into microservices was never on the table during the rewrite. One application could be compared with the old one feature by feature, under one set of tests, with one deployment. Any later split could be decided once the replacement had proved itself.

| Concern | Choice | Why |
| --- | --- | --- |
| HTTP | ASP.NET Core controllers | Maps closely to the old Spring controllers |
| Persistence | EF Core with SQLite | Real relational constraints and transactions, no server to install |
| Tokens | JWT with HS512 | Same token format the frontend already reads |
| Passwords | BCrypt | Same hashing as the old backend, verified with shared fixtures |
| Reminders | A hosted background service | Cancellable 30-second polling with a testable clock |
| Push | WebPush behind an interface | Real delivery in production, a fake sender in tests |
| Tests | xUnit with in-process HTTP hosts | Real middleware, serialisation and database in every API test |

### SQLite in memory, one database per host

SQL Server was taken out of scope. Each backend host creates its own named SQLite database in memory, kept alive by one long-lived "anchor" connection, while each request opens its own connection to the same database.

```mermaid
flowchart LR
    subgraph Host[One backend host]
        direction TB
        Anchor[Anchor connection<br/>opened at startup] -.keeps alive.-> DB[(Named in-memory<br/>SQLite database)]
        R1[Request 1<br/>own connection] --> DB
        R2[Request 2<br/>own connection] --> DB
        W[Reminder worker<br/>own connection] --> DB
    end
    Test1[Test host A] --> DBA[(Its own database)]
    Test2[Test host B] --> DBB[(Its own database)]
%% alt: Inside one backend host, an anchor connection keeps a named in-memory SQLite database alive while each request and the reminder worker open their own connections. Separate test hosts each get their own database.
```

This gave every test an isolated, real relational database for free, and made demos trivial to reset. The trade-off was explicit: stopping the host loses all data. Later, an opt-in SQLite file mode with schema migrations was added for anyone who needed data to survive a restart (part 7 covers that).

### Prove compatibility with shared fixtures

The riskiest part of any backend swap is authentication. If password hashes or tokens differ in subtle ways, users get locked out.

So before any login code was written, a set of synthetic fixtures was generated with the old Java libraries: BCrypt hashes with different prefixes, Unicode passwords, passwords at the 72-byte limit, and a signed token. The C# code had to verify every one of them. In the other direction, a token issued by C# was checked with the Java library. Both directions passed before the login checkpoint started.

```mermaid
sequenceDiagram
    participant J as Java libraries
    participant F as Shared fixture file
    participant C as C#35; implementation
    J->>F: Generate BCrypt hashes and a signed JWT
    C->>F: Verify every hash and the token
    C-->>F: Pass or fail
    C->>J: Issue a token
    J-->>C: Java accepts it
    Note over J,C: Both directions pass before login is built
%% alt: Java libraries generate BCrypt hashes and a signed JWT into a shared fixture file; the C# implementation must verify them all, and a token issued by C# must be accepted by Java, before login work starts.
```

Those fixtures still run today as contract tests, even though the Java code is gone.

### Fix known defects on purpose

The rewrite was a chance to fix things, but only deliberately. Reordering is a good example. The old backend could leave the list half-reordered if something failed mid-way. The new contract:

- the client sends the owner's task IDs in the new order
- the server checks every ID belongs to that owner
- all positions are saved in one transaction
- duplicate, unknown or someone else's IDs are rejected with no change at all

The frontend got a matching fix, working against either backend, so that dragging on page two stays on page two.

### Reminders that are honest about delivery

Reminders moved to a background service that wakes every 30 seconds. It retries failed sends with backoff, removes expired browser subscriptions, and only records a reminder as sent if the reminder wasn't edited in the meantime.

The design documents what it cannot guarantee. The database update and the external push can't happen in one transaction, so a crash at the wrong moment can send a reminder twice. That limit is written down rather than hidden. Before the reminder checkpoint was marked complete, a real browser received a real notification.

### Defer what you can't do properly

Password recovery (C11) needs a way to reach the user, such as email, and that decision wasn't made. Rather than build a half-secure version, the checkpoint was deferred and the old, unsafe recovery endpoints were made unable to change credentials. Tests prove they stay that way.

## Moving the tests

The old backend's tests were the specification. Each Java test suite was mapped to its C# replacement in a migration table, layer by layer, and moved in the same checkpoint as the feature it covered. Where a Java test only checked library details, it was replaced by tests of the behaviour on the wire.

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#4f7cac"}}}}%%
xychart-beta
    title "C# backend tests passing at each checkpoint"
    x-axis ["C05", "C10", "C13", "C14"]
    y-axis "Tests" 0 --> 110
    bar [24, 67, 89, 98]
%% alt: Bar chart of C# backend tests passing at four checkpoints: 24 at C05, 67 at C10, 89 at C13 and 98 at C14.
```

*The native test suite grew with each checkpoint. The existing Jest and Playwright suites ran against both backends throughout.*

## Switching over, and the way back

Throughout the rewrite, both backends ran side by side on different ports, each with its own data. Scripts and CI could select either one.

Before switching for real, the switch was rehearsed, and so was the way back:

```mermaid
sequenceDiagram
    participant U as Browser test
    participant J as Java backend
    participant C as C#35; backend
    U->>J: Save a task (Java witness)
    U->>C: Switch, save a task (C#35; witness)
    U->>C: Java witness absent, C#35; witness present
    U->>J: Roll back to Java
    U->>J: Java witness still there, C#35; witness absent
    Note over U,C: Then: make C#35; the default, then retire Java
%% alt: Rehearsal sequence: a browser test saves a witness task on Java, switches to C# and saves another, confirms each backend only has its own witness, then rolls back to Java and confirms the original data is intact, before C# becomes the default and Java is retired.
```

Only after that did C# become the default, and only after that was the Java code removed. Its history stays in an archive branch.

## How AI fitted in

AI assistance did much of the typing in this phase: scaffolding controllers, porting tests, writing fixtures. What made that safe was the structure around it. A written plan, a contract inventory, checkpoints with completion checks, and a hand-off record for each step meant every piece of generated code had a clear target and a clear test. Without that structure, a fast rewrite is just a fast way to introduce bugs.

## What I learned

> **In short:** write down the contract first, move in checkpoints you can verify, and rehearse the way back before you need it.

- **The contract is the boundary.** If the frontend and tests don't change, you can prove the backend did.
- **Inventory the real behaviour, defects included.** Then fix defects on purpose, never by accident.
- **Prove the risky compatibility first.** Shared fixtures for passwords and tokens removed the biggest risk before login was built.
- **Keep the old system available** until switching back has been rehearsed.
- **Defer instead of half-building.** A clearly disabled feature is safer than an insecure one.
- **Write down what you can't guarantee**, like duplicate reminders after a crash.

## Next

With a new backend in place, the frontend was next. In part 5, the UI gets a complete, step-by-step redesign, the build tooling moves from Create React App to Vite, and the C# backend learns to serve the React app in production.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. **Part 4: Rewriting the backend from Java to C# without touching the frontend** (you are here)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
