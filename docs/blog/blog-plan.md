# Blog series plan: building the Todo solution

Status: parts 1–3 published on the blog; parts 4–8 planned.
Source: the repository's commit history, from the first commit to the current `main`.

## Editorial decisions

- Format: a series of posts, each readable on its own, with a short "previously" line at the top.
- AI: say that AI assistance was used throughout, and describe how it was used. Do not name specific tools or products.
- References: no commit hashes, PR numbers or branch names. Link to the repository and to its documentation where useful.
- Timeline: describe phases in order. Do not explain gaps between them.

## Audience and angle

- Readers: developers and test engineers interested in full-stack delivery, test strategy, CI, and working with AI.
- Angle: the app is deliberately simple. The story is how the engineering around it matured.
- Tone: honest, including the painful parts.

## Series title options

1. "A Todo app, seriously: building a full-stack solution with AI"
2. "Small app, real engineering"
3. "From Todo app to quality pipeline"

## Posts

### Post 1: Getting something working

- What the solution is: a multi-user Todo app with a React frontend, an API backend, and browser tests.
- Why build it: a learning sandbox that grew into a full delivery pipeline.
- The first version: React with Create React App, a Spring Boot backend, a first Playwright test.
- Early additions: start scripts for Windows, then macOS and Linux; deployment templates; the first GitHub Actions workflows; multi-user support with registration and password reset; an in-memory database option.
- How AI was used at the start: scaffolding, and project rules written for the assistant early on.
- Lesson: generated logs and test output got committed early and had to be cleaned out. Set up `.gitignore` first.

### Post 2: Features that make it feel real

- Admin panel with user approval, pagination and sorting.
- Tags, dark mode, a mobile-responsive layout.
- Due-date reminders with browser push notifications.
- Undo/redo built on a command history (link to the undo/redo design doc).
- Drag-and-drop reordering.
- Design trade-offs to discuss: history kept in the browser rather than on the server; last-save-wins editing.

### Post 3: The CI marathon

- Adding end-to-end tests and a reusable workflow template, then many attempts to get it green.
- Root causes: Node version mismatches, lockfile drift, `npm ci` failures, template parameters, tests depending on existing data.
- Fixes that stuck: tests create their own data at run time; pinned runtimes and lockfiles; a pinned CI image.
- Then API tests and test tags, so suites can be chosen by purpose (smoke vs full acceptance).
- Where AI helped and where it didn't: fast fix attempts are no substitute for understanding the root cause.

### Post 4: Rewriting the backend from Java to C# without touching the frontend

The central architecture post.

- Start with a written plan and an inventory of the API contracts.
- Work through 18 numbered checkpoints, each verified before the next: configuration and OpenAPI, EF Core with SQLite, authentication compatibility, registration and approval, admin, Todo CRUD, tags, atomic reordering, push subscriptions, reminders with retries.
- Key decisions:
  - One ASP.NET Core application organised by feature folders, not microservices, so each feature can be compared with the Java version.
  - SQLite in-memory by default, one database per host, kept alive by an anchor connection. SQL Server dropped from scope.
  - The React frontend stays unchanged. The API contract is the boundary, checked by compatibility tests.
  - Run Java and C# side by side, then switch the default, then retire Java.
  - Email password recovery postponed on purpose rather than half-built.
- How AI made a checkpointed migration practical, and why the written plan mattered more than speed.
- Diagram: architecture before and after.

### Post 5: A modern UI, step by step

- Ten planned steps: baseline, design proposal with an interactive preview, pastel design foundations, workspace shell, forms, task list, admin settings, accessibility, regression and cleanup.
- Keeping typography and layout consistent across light and dark themes.
- Replacing Create React App with Vite and standalone Jest, prompted by security advisories.
- Production hosting: the C# host serves the React bundle with client-side route fallback; a configured admin account is created on first start.
- Screenshots: before and after.

### Post 6: Beyond code coverage

- Coverage shows code ran. Mutation testing shows whether tests would notice a change.
- Mutation testing on backend and frontend: local pilots, triaging surviving mutants (including equivalent ones), opt-in CI runs, versioned reports.
- The quality dashboard: validated metric imports, local history, an offline HTML page with five-run trends, CI collection, Playwright results, live reporting, and an executive summary.
- Unified Allure execution reports built from CI artifacts.
- Faster CI: layers run in parallel, and documentation-only changes skip application tests.
- Lesson: a metric needs its source and freshness next to it, so readers can trust it.
- Screenshot: the dashboard summary.

### Post 7: Discipline that makes AI-assisted work trustworthy

- A review log where every finding gets an ID, priority, evidence, action and acceptance criteria.
- Six required reviews before every push: code, tests, coverage, documentation, test modernisation, security. Documentation-only changes need only the documentation review.
- Design reviews against SOLID principles and design patterns.
- Working rules: one purpose per commit, an issue before implementation, the same Node version locally, in the IDE and in CI.
- Hardening that came out of reviews: optional SQLite files with migrations, sessions and push keys that survive restarts, protection against stale list responses, OpenAPI contract checks.
- Being explicit about what was not verified, such as the limits of live push delivery.
- Excerpt: one finding's lifecycle from the review log.

### Post 8: Lessons and what's next

- Pin everything: runtime, lockfile, CI image.
- Migrate behind a contract, in small checkpoints you can verify.
- Tests own their data and run in isolation.
- Measure test strength, not just test reach.
- Written plans and review records are what make AI-assisted work checkable.
- What's next: open review items, password recovery, hosted deployment verification.

## Visuals to prepare

- Architecture before (React + Spring Boot) and after (React + ASP.NET Core + SQLite + reminder worker + WebPush). The "after" diagram exists in `docs/ARCHITECTURE.md`.
- A phase timeline without dates or gaps, for the series landing page.
- Screenshots: original UI, modernised UI, quality dashboard, an Allure report.
- A sample review-log entry, with sensitive details removed.

## Before writing

- Pick a series title.
- Decide the publishing cadence and where the series will be hosted.
