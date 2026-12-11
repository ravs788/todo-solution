# Small app, real engineering — Part 6: Beyond code coverage

*Previously: the UI was redesigned in ten verified steps, the build moved to Vite, and the C# backend started serving the React app in production. This post asks a harder question: how good are the tests, really? It covers mutation testing, a quality dashboard that tracks results over time, unified test reports, and a faster CI pipeline.*

## Coverage tells you what ran, not what was checked

Code coverage measures which lines executed during the tests. It says nothing about whether any test would notice if those lines were wrong. A test that calls a function and asserts nothing still counts as coverage.

**Mutation testing** answers the second question. A tool makes small deliberate changes to the code — flip a `>` to `>=`, replace `true` with `false`, delete a statement — and runs the tests against each change. Each change is a *mutant*.

```mermaid
flowchart LR
    Code[Original code<br/>if count > 0] --> M1["Mutant 1<br/>if count >= 0"]
    Code --> M2["Mutant 2<br/>if count < 0"]
    Code --> M3["Mutant 3<br/>if true"]
    M1 --> T{Run the tests}
    M2 --> T
    M3 --> T
    T -- a test fails --> K[Killed:<br/>the tests noticed]
    T -- all tests pass --> S[Survived:<br/>a gap, or an equivalent change]
    style K fill:#d8f3dc,stroke:#2d6a4f
    style S fill:#fde2e4,stroke:#c9184a
%% alt: Mutation testing: the original condition count greater than zero is changed into three mutants; the tests run against each; if a test fails the mutant is killed, meaning the tests noticed, and if all tests pass it survives, revealing a gap or an equivalent change.
```

The mutation score is the share of mutants killed. A survivor is either a real gap in the tests or an *equivalent mutant*: a change that doesn't alter behaviour, so no test could catch it.

## Start small, and prove the tool works

Mutation testing is slow: every mutant means another test run. So it started with two bounded scopes rather than the whole codebase:

- **Backend:** the Todo service, the heart of task creation, updates, ordering and ownership.
- **Frontend:** the completion guard, a small hook that stops a late server response from navigating the user away after they have moved on or switched accounts.

The tools were Stryker.NET for C# and StrykerJS with its Jest runner for React.

The first backend attempt taught an important lesson. With the usual .NET test runner, the tool reported results, but it failed to kill a mutant that the tests clearly should catch. The numbers looked plausible and were meaningless. The fix was to use the newer Microsoft Testing Platform runner for mutation runs only, and to add a rule: **every run must kill a known mutant, or the run counts as invalid.**

That rule became one of several integrity checks that fail a run outright:

| Check | Fails the run when |
| --- | --- |
| Baseline | The normal tests fail before any mutation |
| Build and runner | The tool or build errors out |
| Report | The report is missing, empty or malformed |
| Known mutant | A mutant that must be killed survives |

Each run also records whether the code had uncommitted changes, so results can be traced to an exact commit. Survivors themselves are advisory: they are triaged, not used to fail the build.

## Triage the survivors

Each surviving mutant was looked at individually. Some revealed real gaps, and the tests were strengthened: the persistence tests, for example, gained assertions that the earlier version had missed. Others were equivalent: the frontend had two mutants that changed code without changing behaviour. Those stay visible in the report with the reasoning recorded, rather than being suppressed.

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#4f7cac"}}}}%%
xychart-beta
    title "Mutation score after survivor triage (%)"
    x-axis ["Backend: Todo service", "Frontend: completion guard"]
    y-axis "Mutants killed (%)" 0 --> 100
    bar [100, 90]
%% alt: Bar chart of mutation scores after survivor triage: the backend Todo service scope scored 100 percent, 52 of 52 mutants killed, and the frontend completion guard scored 90 percent, 18 of 20 killed, with the two survivors reviewed as equivalent.
```

*Backend: 52 of 52 mutants killed. Frontend: 18 of 20, with the two survivors reviewed as equivalent.*

These are scores for two bounded scopes, not for the whole application, and the reports say so.

## Mutation testing in CI, on your terms

Mutation runs take minutes, not seconds, so they don't run on every pull request. A separate workflow runs:

- when a pull request carries a `mutation-testing` label
- when started manually, for the backend, frontend or both
- once a week on the main branch

Backend and frontend run as separate jobs and publish their HTML and JSON reports as artifacts, along with the run's provenance.

## A dashboard for trends, not just today's number

Every CI run produced coverage reports, mutation reports and test results, and every one of them expired after a few days. There was no way to answer "is this getting better or worse?".

The quality dashboard fixes that. Its design choices were mostly about trust:

```mermaid
flowchart LR
    subgraph CI[CI runs on main]
        R1[Coverage reports]
        R2[Mutation reports]
        R3[Playwright results]
    end
    CI --> Col[Collector<br/>validates each report<br/>against a scope profile]
    Col --> H[(Compact history<br/>on its own branch)]
    H --> Dash[Offline HTML dashboard<br/>last five runs, all-time min and max,<br/>gaps, sources]
    Dash --> Bundle[Downloadable bundle<br/>and job summary]
%% alt: CI runs on main produce coverage, mutation and Playwright reports; a collector validates each against a scope profile and appends compact records to a history branch; an offline HTML dashboard shows the last five runs, all-time minimum and maximum, gaps and sources, and is published as a downloadable bundle and job summary.
```

- **Only verified sources from the main branch are stored.** Pull-request previews are read-only snapshots and never claim to be quality history.
- **Like is compared with like.** Each metric has a versioned scope profile. If the tool, scope or settings change, it becomes a new series instead of a misleading jump in the trend.
- **Gaps stay visible.** A failed or missing run shows as a gap, not as a silent zero or a carried-forward number.
- **Every number shows its source**: which run, which commit, which environment, and how fresh it is. Data older than a week is flagged as stale, and data whose source artifacts have expired is flagged too.
- **Small and offline.** The collector uses only the Python standard library, history is stored as compact numbers rather than raw reports, and the dashboard is a single static HTML page with a strict content security policy.

Later the dashboard gained an executive summary: one verdict at the top, headline figures for end-to-end tests, coverage and mutation score, and the details grouped below by kind of measure. Advisory targets are shown next to each score: above 80% for coverage and above 90% for the bounded mutation scopes.

![The quality dashboard's summary, titled At a glance. A green banner says all 8 quality measures are healthy, noting that one measure was not run in the latest run so its previous result is shown. Three tiles follow: end-to-end tests 100% passing, line coverage 83.3%, and mutation score 97.2%, each split by backend and frontend with its counts, source and date.](images/06/screenshot-dashboard-summary.png)

*The summary built from the CI history on main. Each tile says where its number came from and how recent it is.*

## One report for every test

Each test layer produced its own report format: TRX for C#, JUnit XML for Jest, JSON and JUnit for Playwright. After every regression run on main, a separate workflow now collects those artifacts and builds one **Allure** report across all of them. The same report can be generated locally.

![An Allure report combining the retained local test runs: 682 tests, 673 passed and 9 skipped, grouped into Playwright with 205 passed and 8 skipped, C# with 280 passed, and Jest with 188 passed and 1 skipped.](images/06/screenshot-allure-report.png)

*One Allure report across all three test layers, generated locally from the latest retained runs.*

## A faster, quieter pipeline

Two CI changes made the pipeline faster and the history cleaner.

**Layers run in parallel.** Backend tests, the frontend build and tests, and the Playwright API and UI suites used to run one after another in a single job. They now run as separate jobs, and a final job reports the overall result.

```mermaid
flowchart LR
    C[Classify the change] --> B[Backend tests]
    C --> F[Frontend build and tests]
    C --> A1[Playwright API]
    C --> A2[Playwright UI]
    B --> R[Overall result]
    F --> R
    A1 --> R
    A2 --> R
    C -. Markdown only .-> R
%% alt: CI pipeline: a classify step starts backend tests, the frontend build and tests, the Playwright API suite and the Playwright UI suite in parallel, all feeding an overall result; a Markdown-only change skips straight to the overall result.
```

**Documentation-only changes skip the application tests.** A classifier checks whether every changed file is ordinary Markdown. If so, the test jobs are skipped and the result still reports success. This saved time, and it also stopped documentation edits from adding misleading entries to the test history.

## How AI fitted in

AI assistance made it practical to build tooling like the dashboard collector and its tests quickly. But the most valuable decisions here were about distrust: the known-mutant check, refusing to compare different scopes, showing gaps instead of guesses, flagging stale data. Generated code is quick to produce and easy to believe. The checks are what make the numbers worth reading.

## What I learned

> **In short:** measure whether the tests would notice a change, and make every number show where it came from.

- **Coverage and mutation scores answer different questions.** Use both.
- **Start mutation testing on a small, important scope.** It is slow, and it is most useful where bugs are most expensive.
- **Prove the tool works**: a run that can't kill a known mutant is not a result.
- **Triage survivors, don't suppress them.** Record why an equivalent mutant is harmless.
- **Trends need consistent scopes**, visible gaps, and visible sources.
- **Parallel layers and skipping docs-only changes** make CI faster without lowering the bar.

## Next

By now the project had a lot of moving parts and a lot of AI-assisted change. In part 7: the review discipline that kept it trustworthy — a review log with evidence for every finding, six required reviews before every push, design reviews — and the hardening that came out of it.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. **Part 6: Beyond code coverage** (you are here)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
