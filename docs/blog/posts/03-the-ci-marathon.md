# Small app, real engineering — Part 3: The CI marathon

*Previously: the Todo app gained an admin workflow, tags, dark mode, a mobile layout, reminders, undo/redo, and drag-and-drop. This post goes back to the point where end-to-end tests joined the CI pipeline, and what it took to make them pass reliably.*

## The plan

The plan was simple:

1. Write Playwright end-to-end tests for the main user journeys: logging in, creating, editing and deleting tasks, registering a user and having an admin approve them, and changing passwords.
2. Put them in CI with one **reusable workflow** that builds the backend, tests the frontend, starts the app, and runs the browser tests.
3. Call that workflow twice: a **quick smoke suite on every pull request**, and the **full regression suite on every merge to main**. The two differ only by a test tag passed as an input.

```mermaid
flowchart LR
    PR([Pull request opened]) --> Smoke["PR Smoke Suite<br/>tag = @smoke"]
    Merge([Merge to main]) --> Reg["Merge Regression Suite<br/>no tag: run everything"]
    Smoke --> P
    Reg --> P
    subgraph T[Reusable test workflow]
        direction LR
        subgraph P[1 · Prepare]
            direction TB
            s1[Check out code] --> s2[Set up Java 17 and Node]
        end
        subgraph U[2 · Unit tests]
            direction TB
            s3[Backend tests] --> s4[Frontend tests]
        end
        subgraph E[3 · End-to-end]
            direction TB
            s5[Start backend and frontend] --> s6[Wait until both ports respond]
            s6 --> s7[Install Playwright browsers]
            s7 --> s8[Run Playwright tests<br/>filtered by tag if given]
            s8 --> s9[Upload reports]
        end
        P --> U --> E
    end
%% alt: CI pipeline: pull requests run the smoke suite and merges to main run everything, both through one reusable workflow with three stages: prepare, unit tests, and end-to-end tests.
```

*One reusable workflow, two callers. The only difference between them is the tag.*

The design held up, and the same structure is still in use. Getting it to pass took around thirty commits over three days.

## What "another attempt" looks like

The commit messages from those days tell the story: "fixing ci again", "another attempt to fix ci", "attempt to fix ci again !!!", "let us try again :(", "another attempt at fixing run", "fixed again".

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#4f7cac"}}}}%%
xychart-beta
    title "Commits per day while adding end-to-end tests to CI"
    x-axis ["Day 1", "Day 2", "Day 3"]
    y-axis "Commits" 0 --> 22
    bar [5, 18, 20]
%% alt: Bar chart of commits per day while adding end-to-end tests to CI: 5, then 18, then 20.
```

Most of those commits touched one file:

```mermaid
%%{init: {"themeVariables": {"pie1": "#c9184a", "pie2": "#adb5bd", "pieStrokeColor": "#ffffff", "pieOpacity": "0.9"}}}%%
pie showData
    title 39 commits on the end-to-end branch
    "Edited the reusable workflow" : 28
    "Everything else" : 11
%% alt: Pie chart: of 39 commits on the end-to-end branch, 28 edited the reusable workflow and 11 changed other files.
```

Looking back at the diffs, the failures fall into a handful of categories, and most of them are worth knowing about.

| # | Failure | Symptom | Fix that held |
| --- | --- | --- | --- |
| 1 | Node version kept changing | Install errors that moved around | One pinned version everywhere |
| 2 | Lockfile drift | `npm ci` refused to install | Regenerate with the pinned toolchain |
| 3 | Reusable workflow syntax | Workflow not found, inputs ignored | Correct paths and one input name |
| 4 | Tests shared a root package | Wrong dependencies, missing reports | Tests became their own package |
| 5 | App not ready | Connection refused | Wait for both ports, later a preflight |
| 6 | Missing test data | Login failed in CI only | Create accounts at startup, later per-test data |
| 7 | Parallel tests collided | Random failures | One worker, later real isolation |

### 1. The Node version kept changing

The Node.js version in the workflow went from 22 to 20, back to 22, and then to 20 again. Each change fixed one install error and caused another, because the lockfile, the frontend's build tooling and the Playwright package each expected something slightly different.

**What fixed it for good:** one pinned version, used everywhere. Much later the project pinned an exact Node version for local development, the IDE and CI alike, and a wrapper script refuses to run with anything else. Mismatches stopped being something to debug and became an error with a clear message.

### 2. The lockfile drifted

Several commits did nothing except regenerate `package-lock.json`. The lockfile had been created with a different npm version, and in places pointed to a different package registry than the one CI used. `npm ci` is strict about that, which is exactly why it is the right command for CI. It refuses to guess.

**What fixed it:** regenerating the lockfile with the pinned toolchain, removing the custom registry reference, and treating any lockfile change as something to review rather than something incidental.

### 3. Reusable workflows have sharp edges

A few failures were purely about GitHub Actions syntax:

- A reusable workflow must be referenced as `./.github/workflows/name.yml`. Without the leading `./`, it does not resolve.
- The input was called `e2e-grep` in one file and `e2e_tag` in another.
- The reusable template was briefly also triggered on `push` and `pull_request` itself, so it ran twice with different inputs.
- Shell conditionals inside YAML were rewritten several times before the "run everything" and "run only tagged tests" branches both behaved.

**What fixed it:** small, careful changes, and reading the documentation rather than guessing. None of these are difficult in isolation. Together, with a slow feedback loop, they consumed a day.

### 4. Where do the tests live?

The browser tests started at the repository root, sharing a `package.json` with other tooling. In CI, installing the right dependencies in the right working directory went wrong several ways. Dependencies were installed in one folder and tests run from another, and reports were uploaded from a folder that didn't exist.

```mermaid
flowchart LR
    subgraph Before
        direction TB
        root["repository root<br/>package.json<br/>playwright.config.ts"] --- specs1[test specs]
        root --- rep1[reports in root]
    end
    subgraph After
        direction TB
        e2e["tests-e2e/<br/>package.json<br/>playwright.config.ts"] --- specs2[ui-tests/ and api-tests/]
        e2e --- data[test-data/]
        e2e --- rep2[reports inside tests-e2e/]
    end
    Before ==> After
%% alt: Folder change: end-to-end tests moved from the repository root into a self-contained tests-e2e package with its own configuration, test folders, test data and reports.
```

**What fixed it:** moving the end-to-end tests into their own folder, with their own `package.json`, Playwright configuration and report output. A test suite that is a self-contained package is much easier to install and run in any environment.

### 5. The app wasn't ready when the tests started

Browser tests need a running backend and frontend. Early versions started them in the background and began testing immediately, or waited on the wrong port. The fix was to start both, then wait until both ports actually accepted connections before running any test.

```mermaid
sequenceDiagram
    participant CI as CI job
    participant BE as Backend
    participant FE as Frontend
    participant PW as Playwright
    CI->>BE: Start in background
    CI->>FE: Start in background
    loop Until both respond
        CI->>BE: Port open?
        CI->>FE: Port open?
    end
    CI->>PW: Run tests
    PW->>FE: Drive the browser
    FE->>BE: API calls
%% alt: Readiness sequence: the CI job starts the backend and frontend, waits until both respond, then runs Playwright against them.
```

Later this grew into a proper preflight check: before tests run, confirm that the backend is up and seeded with the data the tests expect, and fail with a clear message if it isn't.

### 6. Tests depended on data that wasn't there

This was the most important failure. Locally, the tests passed because the developer's database already contained the users they needed. In CI, the database started empty.

The first fix inserted a test user with a SQL seed script. That broke depending on which database the backend used. The fix that held created the needed accounts in application code when the backend started, so every database, in memory or not, had them.

That solved the immediate problem, but it was not the end state. Data that "is always there" couples tests to each other and to the environment. Later the project moved towards tests that create the data they need, unique per run, and towards seeding that happens only when explicitly enabled for development. The hard-coded default accounts were eventually replaced by an admin account created from configuration.

```mermaid
flowchart LR
    A["Local database<br/>already had users"] -->|"fails in CI"| B["SQL seed script<br/>inserts a test user"]
    B -->|"breaks on another database"| C["Accounts created in code<br/>at backend startup"]
    C -->|"later"| D["Tests create their own data<br/>seeding only when opted in<br/>admin from configuration"]
    style A fill:#fde2e4,stroke:#c9184a
    style B fill:#fff1c1,stroke:#b08900
    style C fill:#e0f0ff,stroke:#1d4ed8
    style D fill:#d8f3dc,stroke:#2d6a4f
%% alt: Test data evolution: local data that already existed, then a SQL seed script, then accounts created at backend start-up, and finally tests that create their own data.
```

*How test data evolved, from "it works on my machine" to tests that own their data.*

### 7. Parallel tests stepped on each other

With the data problem fixed, tests still failed intermittently when run in parallel, because several tests changed the same shared users and tasks. The quick fix was to run CI tests on one worker. It worked, at the cost of speed.

That is a common and reasonable trade-off, but it hides a real problem: the tests were not isolated. Proper test isolation came much later, with each test owning its data and the suite able to run in parallel again.

## After the marathon: test tags and API tests

Once CI was stable, the test suite grew in a more structured way:

- **API tests** joined the browser tests, checking the backend's endpoints directly: authentication, admin actions, Todo operations and utility endpoints. API tests are faster and more precise than browser tests for anything that doesn't need a browser.
- **Every test got tags**, such as `@smoke` and `@regression`, so each pipeline could choose its suite by purpose rather than by file.
- **UI and API tests were split into separate folders and projects.**

```mermaid
flowchart LR
    PR([Pull request]) --> U1[Unit and integration tests<br/>backend and frontend] --> S1["Playwright API and UI tests<br/>tagged @smoke only"]
    M([Merge to main]) --> U2[Unit and integration tests<br/>backend and frontend] --> S2["Playwright API and UI tests<br/>every test"]
    style S1 fill:#fff1c1,stroke:#b08900
    style S2 fill:#d8f3dc,stroke:#2d6a4f
%% alt: What each pipeline runs: pull requests run unit and integration tests then smoke-tagged Playwright tests; merges to main run unit and integration tests then every Playwright test.
```

The pull-request pipeline stayed quick, and the merge pipeline stayed thorough.

## The role of AI in a CI firefight

This phase showed both sides of AI assistance clearly.

On the plus side, it is very fast at producing a plausible fix: a different Node version, a changed path, another install step. On the minus side, that is exactly the problem. When each attempt takes several minutes in CI, trying plausible fixes one after another becomes a slow loop that changes many things and teaches you little. Several of the thirty commits reversed earlier ones.

```mermaid
flowchart TB
    subgraph Slow[What happened]
        direction LR
        f1[CI fails] --> f2[Try a plausible fix] --> f3[Push] --> f4[Wait several minutes] --> f1
    end
    subgraph Fast[What works better]
        direction LR
        g1[CI fails] --> g2[Read the first error] --> g3[Reproduce locally<br/>clean install, same versions] --> g4[Change one thing<br/>and know why] --> g5[Push once]
    end
    Slow ~~~ Fast
    style Slow fill:#fde2e4,stroke:#c9184a
    style Fast fill:#d8f3dc,stroke:#2d6a4f
%% alt: Two loops: what happened was fail, try a plausible fix, push, wait, repeat; what works better is read the first error, reproduce locally, change one thing, and push once.
```

What would have shortened it:

- **Reproduce locally first.** Run the same commands, with the same Node version and a clean install, before pushing.
- **Read the full log** and find the first error, not the last.
- **Change one thing at a time**, and know why you expect it to work.
- **Ask the assistant to explain the failure**, not just to fix it.

Later in the project, this turned into a habit: every finding is written down with its evidence, the fix, and how to verify the fix. Part 7 is about that.

## What I learned

> **In short:** when CI is red, slow down. Pin your tools, own your test data, and understand each failure before changing anything.

- **Pin the toolchain.** One runtime version, one lockfile, one CI image, the same everywhere.
- **Use `npm ci` in CI**, and treat lockfile changes as real changes.
- **Make the test suite a self-contained package.**
- **Wait for readiness, then check it.** "The port is open" is not the same as "the app is ready with the right data".
- **Tests should own their data.** Seeded shared data is a shortcut, and isolation problems come back later.
- **When CI fails, slow down.** Reproduce, read, and understand before changing anything.

## Next

At this point the app had features, unit tests, API tests, browser tests and a working pipeline. In part 4, the backend is rewritten from Java to C#, in 18 verified checkpoints, while the React frontend keeps working against the same API.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. **Part 3: The CI marathon** (you are here)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
