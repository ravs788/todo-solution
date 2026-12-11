# Small app, real engineering — Part 7: Discipline that makes AI-assisted work trustworthy

*Previously: mutation testing, a quality dashboard with trends and sources, unified test reports, and a faster CI pipeline. This post is about the process that held it all together: a review log with evidence for every finding, required reviews before every push, design reviews, and the hardening they led to.*

## The problem with fast change

By this point, AI assistance was producing a lot of change, quickly: a backend rewrite, a redesign, new tooling. Speed was not the problem. The problem was knowing which of that change could be trusted.

Generated code is fluent. It compiles, it reads well, and it often comes with tests that pass. None of that proves it is right. What made the work trustworthy was not any single tool, but a set of habits that make every claim checkable.

## A review log with evidence

Every actionable problem found — by a review, a test, or while implementing something else — gets an entry in one review log in the repository. Each entry has:

- a stable ID and a priority: **P1** urgent, **P2** significant, **P3** minor
- the **evidence**: what was observed, and how to reproduce it
- the **impact**: who or what it affects
- the **action** to take
- **acceptance criteria**: how to tell it is really fixed
- its **status**, and where it was fixed

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Open: found, with evidence
    Open --> Implemented: fix written
    Implemented --> Closed: acceptance criteria verified
    Open --> Deferred: accepted trade-off,<br/>with a revisit trigger
    Open --> Blocked: needs an external decision
    Deferred --> Open: trigger happens
    Blocked --> Open: decision made
%% alt: Lifecycle of a review finding: it is opened with evidence, implemented, and closed once its acceptance criteria are verified; it can instead be deferred as an accepted trade-off with a revisit trigger, or blocked on an external decision, and return to open later.
```

"Implemented" and "closed" are different states on purpose. A fix that hasn't been verified against its acceptance criteria stays open. A deliberate trade-off is recorded as deferred, with the condition that would make it worth revisiting, instead of quietly disappearing.

```mermaid
%%{init: {"themeVariables": {"pie1": "#c9184a", "pie2": "#4f7cac", "pie3": "#adb5bd", "pieStrokeColor": "#ffffff", "pieOpacity": "0.9"}}}%%
pie showData
    title 127 closed findings by priority
    "P1 urgent" : 3
    "P2 significant" : 59
    "P3 minor" : 65
%% alt: Pie chart of 127 closed review findings by priority: 3 urgent P1, 59 significant P2 and 65 minor P3.
```

*At the time of writing, 145 findings had been logged: 127 closed, and 18 still open, deferred or awaiting verification.*

## Six reviews before every push

Reviews used to happen before each commit. That was too often: small commits piled up behind reviews of half-finished work. They moved to **before every push**, covering everything that is about to leave the machine.

```mermaid
flowchart LR
    I[GitHub issue<br/>outcome and<br/>acceptance criteria] --> C[Small, focused<br/>commits]
    C --> Q{Only Markdown<br/>changed?}
    Q -- yes --> D[Documentation<br/>review]
    Q -- no --> S["<b>Six reviews</b><br/>code · tests · coverage<br/>documentation<br/>test modernisation<br/>security"]
    D --> L[Record outcomes<br/>in the review log]
    S --> L
    L --> P[Push]
%% alt: Workflow: a GitHub issue records the outcome and acceptance criteria, then small focused commits; if only Markdown changed, a documentation review is enough, otherwise six reviews run covering code, tests, coverage, documentation, test modernisation and security; outcomes are recorded in the review log before pushing.
```

Each review has a narrow question, and each outcome is written down: what was checked, what was found, and — just as important — what was *not* verified, such as a test that needs a real browser or a hosted CI run.

Three working rules sit around the reviews:

- **An issue first.** Before implementing a feature or fixing a review finding, there is a GitHub issue with the intended outcome and acceptance criteria.
- **One purpose per commit.** A feature, a fix, or one logical step, with its tests and documentation alongside.
- **Inspect what you stage.** Only the files that serve the commit's purpose go in.

The process is not only for application code. Even the scripts that publish this blog went through it, and the reviews found real bugs: a converter that could loop forever on an ordinary code block, and an uploader that would never re-upload an edited diagram.

## Reviews through a design lens

Alongside the per-push reviews, two broader reviews looked at the code through specific lenses: **SOLID** principles and **design patterns**. They asked questions a line-by-line review rarely asks: does this object have one reason to change? Does this pattern's lifetime match the data it holds?

They found problems that no test had caught:

| Lens | What was found | Fix |
| --- | --- | --- |
| Singleton vs. session scope | The browser's push subscription outlived the account that created it. On a shared browser, a second user could see "enabled" and receive the first user's task title in a notification. | Settings checks the subscription belongs to the current account; transfer is explicit; notifications no longer include task text. |
| Command pattern | Undo restores a deleted task by creating it again. If the server saved it but the response was lost, retrying Undo created a second copy. | Each restore carries an idempotency key, so a retry returns the same task. |
| Adapter | The reminder worker depends on a push-sender interface, with a fake sender in tests. | Confirmed as a good boundary and kept. |

Both bugs were invisible in normal use and obvious once someone asked the right design question.

## Hardening for real use

Many findings were about what happens when things restart or race. Together they moved the app from "demo that resets" towards "something a single server could run for real":

```mermaid
flowchart TB
    subgraph Contracts[Contracts are checked]
        direction LR
        c1[API responses validated against<br/>the generated OpenAPI document]
    end
    subgraph UI[The UI copes with races]
        direction LR
        u1[A slow list response can't<br/>undo a newer change]
        u2[A stale push subscription can be<br/>recovered from Settings]
    end
    subgraph Identity[Identity survives restarts]
        direction LR
        i1[Configured JWT signing key:<br/>sessions stay valid]
        i2[Configured push keys:<br/>browser subscriptions keep working]
    end
    subgraph Data[Data survives restarts]
        direction LR
        d1[Optional SQLite file storage]
        d2[Schema tracked with migrations]
        d3[Development and Production files<br/>can't be mixed up]
    end
%% alt: Four groups of hardening: data survives restarts through optional SQLite file storage, migrations and separated Development and Production files; identity survives restarts through a configured JWT signing key and configured push keys; the UI copes with races so slow list responses cannot undo newer changes and stale push subscriptions can be recovered; and API responses are validated against the generated OpenAPI document.
```

The in-memory database stays the default for tests and demos. File storage is opt-in, and the backend refuses to open a Development database in Production or the other way round.

## Saying what isn't verified

The habit that matters most is being explicit about limits. The review log and documentation state plainly, for example:

- Browser reminders are best effort. A crash at the wrong moment can send one twice, and that is documented rather than hidden.
- Live push delivery across a server restart still needs a real browser test.
- The browser tests run against emulated phone and tablet sizes, not physical devices.
- Historical test results don't prove that current, unpushed code passes.

A claim with a stated limit is more useful than a confident claim nobody can check.

## How AI fitted in

This is where AI assistance changed the most. The assistant follows the repository's written instructions: which reviews to run, what to record, when an issue is required, how to commit. Those instructions started as a short rules file and grew, finding by finding, into the process described here.

The effect is that AI-assisted work leaves the same evidence a careful engineer would: an issue, focused commits, review outcomes with limits, and findings with acceptance criteria. Trust doesn't come from the assistant being right. It comes from every claim being checkable.

## What I learned

> **In short:** write findings down with evidence and acceptance criteria, review before every push, and state what you didn't verify.

- **Separate "fixed" from "verified".** A finding closes when its acceptance criteria pass, not when code is written.
- **Record trade-offs with a revisit trigger**, so they don't silently become permanent.
- **Review before pushing**, not before every commit.
- **Use design lenses.** SOLID and pattern reviews found bugs that tests and line reviews missed.
- **Harden for restarts and races** before calling anything production-ready.
- **Write the process down.** For AI-assisted work, written instructions are what make behaviour consistent.

## Next

In the final part: the lessons from the whole journey, what is still open, and what comes next.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. **Part 7: Discipline that makes AI-assisted work trustworthy** (you are here)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
