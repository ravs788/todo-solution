# Small app, real engineering — Part 8: Lessons and what's next

*Previously: a review log with evidence for every finding, six reviews before every push, design reviews, and the hardening they led to. This final part looks back over the whole journey and ahead at what is still open.*

## Where it started, and where it is now

The project began as a weekend-sized to-do app: React, Spring Boot, a login page and a list. It is still a to-do app. What changed is everything around it.

```mermaid
flowchart LR
    subgraph Before[At the start]
        direction TB
        b1[React app<br/>Create React App]
        b2[Spring Boot API]
        b3[SQL Server database]
        b1 --> b2 --> b3
    end
    subgraph Now[Now]
        direction TB
        n1[React app<br/>Vite, pinned Node]
        n2[ASP.NET Core API<br/>OpenAPI contract]
        n3[SQLite<br/>in memory or on file,<br/>with migrations]
        n4[Reminder worker<br/>and browser push]
        n5[Unit, API, browser and<br/>mutation tests in CI]
        n6[Quality dashboard<br/>and review log]
        n1 --> n2 --> n3
        n2 --> n4
    end
    Before ==> Now
%% alt: Before and after. At the start: a Create React App frontend, a Spring Boot API and a SQL Server database. Now: a Vite React app on pinned Node, an ASP.NET Core API with an OpenAPI contract, SQLite in memory or on file with migrations, a reminder worker with browser push, unit, API, browser and mutation tests in CI, and a quality dashboard with a review log.
```

The app's features grew modestly. The engineering around the app grew a lot more, and that was the point.

## Five lessons

### 1. Pin everything

Most of the CI marathon in part 3 came from things that were *almost* the same: a Node version that kept changing, a lockfile created with a different npm. Once the runtime, the lockfile and the CI image were pinned, and the same versions were used locally, in the editor and in CI, the "works on my machine" failures stopped.

### 2. Migrate behind a contract, in small checkpoints

The Java-to-C# rewrite in part 4 worked because the API contract came first, and the frontend never had to change just to keep working. Eighteen small checkpoints, each verified before the next, and a rehearsed way back, made a rewrite feel like routine work.

### 3. Tests own their data

Flaky tests nearly always came back to shared state: one test's user or task leaking into another. Tests that create their own data, with unique names, against their own database, can run in any order and fail only when something is actually wrong.

### 4. Measure test strength, not just test reach

Coverage says which code the tests *ran*. Mutation testing, in part 6, says whether they would *notice* if that code broke. Running both, and showing both on one dashboard with their sources, gave a picture I could actually trust.

### 5. Write it down

For AI-assisted work this lesson mattered most. Plans, checkpoints, review findings with acceptance criteria, and explicit limits made the work checkable, by me now and by anyone later. Part 7 covers this in detail.

```mermaid
flowchart TB
    L1[Pin everything] --> R[Fewer surprises]
    L2[Migrate behind a contract] --> R
    L3[Tests own their data] --> T[Tests you can trust]
    L4[Measure test strength] --> T
    L5[Write it down] --> C[Work anyone can check]
    R --> G[Confidence to change things]
    T --> G
    C --> G
%% alt: The five lessons and what they lead to: pinning everything and migrating behind a contract lead to fewer surprises; tests owning their data and measuring test strength lead to tests you can trust; writing it down leads to work anyone can check; all three lead to confidence to change things.
```

## What surprised me

- **The rewrite was the easy part.** Replacing the whole backend went more smoothly than getting CI stable.
- **The design reviews found the subtle bugs.** Two of the most interesting bugs — a push subscription that outlived its account, and an Undo that could restore a task twice — were found by asking design questions, not by running tests.
- **Deleting tests can be progress.** The UI cleanup reduced the test count, because overlapping tests were merged into clearer ones.
- **The process scaled down well.** Even the scripts that publish this blog went through the same reviews, and the reviews found real bugs in them.

## What is still open

The review log is honest about what isn't done. At the time of writing, 18 items remain. The main ones fall into three groups:

```mermaid
flowchart TB
    subgraph Defer[Accepted trade-offs]
        direction LR
        d1[Password recovery]
        d2[Possible repeat reminder<br/>after an interrupted send]
        d3[Push retry policy]
        d4[Named authorisation policies]
        d5[Parallel browser tests]
        d6[Shared launcher code]
    end
    subgraph Act[Needs action]
        direction LR
        a1[Dependency advisories<br/>and a .NET runtime update]
        a2[One entry point<br/>for all reports]
    end
    subgraph Verify[Built, awaiting verification]
        direction LR
        v1[Live push delivery<br/>across a restart]
        v2[Coverage above 80% and<br/>mutation score above 90%<br/>on hosted runs]
        v3[Self-starting browser tests<br/>in hosted CI]
        v4[Windows launchers<br/>on a real Windows machine]
    end
%% alt: The main open items in three groups. Built and awaiting verification: live push delivery across a restart, coverage above 80 percent and mutation score above 90 percent on hosted runs, self-starting browser tests in hosted CI, and Windows launchers on a real Windows machine. Needs action: dependency advisories and a .NET runtime update, and one entry point for all reports. Accepted trade-offs: password recovery, a possible repeat reminder after an interrupted send, push retry policy, named authorisation policies, parallel browser tests and shared launcher code.
```

Each accepted trade-off has a recorded trigger for revisiting it. For example:

| Trade-off | Revisit when |
| --- | --- |
| Password recovery stays disabled | A recovery channel is approved and self-service recovery becomes a release requirement. |
| A reminder can repeat after an interrupted send | A second worker is added, or recovery after interruption is promised. |
| Browser tests run one at a time in CI | CI duration is measured and account isolation is proven in a parallel pilot. |
| Bash and Windows launchers are kept in step by a parity check | Both need another substantial change, or the parity check catches a regression again. |

## What's next

The direction is a single-server deployment with durable data and a reproducible test setup:

1. **Finish verification.** Run the self-starting browser tests in hosted CI, confirm live push delivery after a restart, and check the Windows launchers on Windows.
2. **Close the security items.** Update the .NET runtime and clear the remaining dependency advisories.
3. **Hit the quality targets on hosted runs**, with coverage above 80% and mutation score above 90%, from sources the dashboard can trace.
4. **Deploy it for real**, on one server with file storage and configured keys, and verify the restart story end to end.
5. **Revisit trade-offs only when their triggers fire**, not before.

## How AI fitted in

Across the whole series, AI assistance wrote much of the code, tests and documentation, and helped research unfamiliar tools. What it didn't replace was judgement: deciding what to build, choosing the trade-offs, and refusing to call something done until there was evidence.

The pattern that worked was simple. Give the assistant clear written rules and a small, well-defined step. Ask for evidence, not assurances. Record the outcome. Then take the next step.

## What I learned

> **In short:** a small app is a good place to practise real engineering. Pin your tools, change things in verified steps, make tests trustworthy, and write down what you know and what you don't.

## Thank you

Thank you for reading the series. If you are building something small to learn, my one piece of advice is to treat it as if it were real: give it a contract, a pipeline, honest tests and a review log. It doesn't take long before the habits matter more than the app.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. **Part 8: Lessons and what's next** (you are here)
