# Mutation testing adoption plan

> Archived December 10, 2026 after completion of this initiative. See the [current operational guide](../../mutation-testing-operations.md) for day-to-day commands. Milestone evidence retains its original scope and verification limits.

[Documentation](../../../README.md) · [Review item R62](../../../REVIEW.md#r62) · [Current CI](../../../REFERENCE.md#ci-and-limits)

Prepared December 10, 2026 against `main` at `9ba5b4e`. **Status: MT01–MT06 complete for the agreed bounded scope.** [Compatibility evidence](mutation-testing-mt01.md) records the exact pins, results and native preview-runner limitation. The separate optional mutation workflow and its reports passed hosted verification; normal PR check dependencies are unchanged. See [execution and cost evidence](../../mutation-testing-operations.md#hosted-verification). Implement milestones individually on a feature branch. Keep normal tests and the parallel CI workflow working throughout.

## Purpose and boundaries

Mutation testing deliberately changes application logic and reruns tests to see whether assertions detect the change. It complements line/branch coverage: executing an ownership condition does not prove a test rejects the wrong owner. We have bounded pilot results but no whole-application mutation baseline; this plan does not claim that the current tests are ineffective.

Begin with C# business rules and React state/lifetime logic. Keep existing native, Jest and Playwright checks. Browser E2E remains acceptance coverage rather than the first mutation runner: repeated browser startup would add cost, while native/component tests give faster, narrower feedback. Do not mutate the test code, generated output, third-party libraries or a running development deployment. Email recovery and Windows remain deferred.

## Tool decisions and rationale

| Layer | Proposed tool | Fit and alternatives |
| --- | --- | --- |
| C# API | **Stryker.NET**, installed as a pinned local `dotnet-stryker` tool under `todo-backend/.config/dotnet-tools.json` | Reuses the API/test projects and produces reviewable mutation reports. The initial VSTest experiment failed; the bounded pilot now explicitly uses Stryker’s MTP preview while retaining the normal VSTest adapter; do not migrate test frameworks to add mutation testing. Keeping coverage alone is cheaper but cannot measure detection of deliberate changes. |
| React/JavaScript | **StrykerJS** with matching pinned `@stryker-mutator/core` and `@stryker-mutator/jest-runner` dev dependencies in `todo-frontend` | Reuses Jest, Babel and React Testing Library. Vite handles the application bundle; it does not require a switch to Vitest for this work. Avoid a generic command runner unless the Jest integration fails a documented compatibility gate. |
| Reporting | Local **HTML and JSON reports**, job summary and GitHub artifacts | Review survivors and retain machine-readable counts without requiring a hosted dashboard, credentials or another service. Reports may contain source code; use repository artifact access and seven-day retention. |
| CI | Separate opt-in/manual workflow, then a scheduled run | Independent backend/frontend jobs preserve normal PR checks. Start without a mutation-score release gate; determine whether changed-code checks are worth adding from measured cost and findings. |

Official [Stryker.NET prerequisites](https://stryker-mutator.io/docs/stryker-net/getting-started/) currently require .NET 10 or newer to run the tool, which aligns with this repository’s SDK family. Its [runner configuration](https://stryker-mutator.io/docs/stryker-net/configuration/#test-runner-string) defaults to VSTest and labels MTP support preview. Runtime/adapter compatibility remains a pilot requirement.

StrykerJS provides a [Jest integration](https://stryker-mutator.io/docs/stryker-js/jest-runner/); its [upstream package source](https://github.com/stryker-mutator/stryker-js/blob/master/packages/jest-runner/package.json) currently lists Node >=22 and uses Jest 30 in development. That source is not proof that a particular published version works with our exact Jest patch. **Released pins selected in MT01: Stryker.NET 5.2.0 and StrykerJS/Jest runner 10.1.1.** Recheck before future upgrades, checking package metadata, dependency advisories and actual execution. See the compatibility evidence for installed versions and the public audit result; R57’s extra source-verification limits remain.

## Compatibility gates before broader adoption

| Existing repository boundary | Required pilot evidence |
| --- | --- |
| .NET SDK 10.0.404, `net10.0`, xUnit v3 3.2.2, Visual Studio adapter 4.0.2 and `TestingPlatformDotnetTestSupport=false` | Baseline test discovery/execution succeeds under Stryker’s VSTest path. Confirm `.slnx` discovery or explicit project/test-project configuration supported by the selected version. VSTest failed the known-mutation gate; the explicit mutation-only MTP preview exception and its results are documented in the compatibility evidence. Do not alter normal test invocation. |
| SQLite in-memory hosts and background worker | Mutant tests use test-owned hosts/data, controlled time/senders and existing fixture isolation. No live backend, shared seeded accounts, external push delivery or development-server watcher. |
| Node 24, Jest/babel-jest/jsdom environment 30.5.2, CommonJS configs and Babel JSX transform | Preserve the existing test set, mock-reset semantics and asynchronous assertions. Verify source paths inside Stryker’s sandbox, parent/shared file access and Node wrapper behavior. |
| Custom `src/test/BrowserEnvironment.cjs` | Use a mutation-only adapter/config with the documented `mixinJestEnvironment` integration while preserving the custom environment’s Fetch/Request/Response/TextEncoder APIs. Demonstrate genuine mutant coverage and detection; a passing dry run alone is insufficient. Normal Jest must still work without invoking Stryker. |
| Ordinary JUnit/coverage locations | Mutation-specific reporting must not overwrite normal Jest XML or LCOV/Cobertura output, or collect duplicate regular coverage during every mutant run. Keep artifacts and caches separate. |

## Initial scope and meaningful mutations

| Order | Source to pilot / expand | Existing test evidence and expected detection |
| --- | --- | --- |
| Backend pilot | `todo-backend/src/TodoBackend.Api/Features/Todos/TodoService.cs`, initially Basic mutators in this file with TodoServiceTests validating ownership/list/find/delete paths | `TodoServiceTests.cs` checks empty foreign-owner results, missing foreign-owned items and forbidden deletion. Reversing/removing ownership checks must be detected; expand method scope only after measuring cost. |
| Frontend pilot | `todo-frontend/src/hooks/useCompletionGuard.js` | Existing hook tests check current-screen acceptance, URL change before unmount, replaced session and unmount. Removing any guard should cause a relevant test to fail. |
| Backend expansion | Todo ordering/tag/reminder rules, then auth/approval/token/bootstrap rules | Use existing service/HTTP/reorder/reminder/bootstrap tests to target boundary conditions, owner isolation, ACTIVE/admin checks, reminder versions and retry limits. Treat expensive BCrypt work and asynchronous worker timeouts carefully. |
| Frontend expansion | Command/history state, session invalidation and form feedback | Use Jest hook/context/component suites to detect lost submission locks, wrong undo state, stale completion and failure/retry regressions. Keep UI appearance assertions in their existing browser tests. |

Start with explicit files/regions rather than the entire tree. Exclude test/fixture code, build/coverage output, dependency directories and generated code. Defer entry-point wiring, static startup and third-party cryptographic implementation from the pilot; these are scope limits, not evidence those areas are correct. Record every exclusion with a reason and review it when expanding. Never exclude a surviving business rule solely to improve the score.

## Milestones

MT01–MT04 are **verified locally**, MT05 is **verified on GitHub**, and MT06 is **complete: retain advisory scores with mandatory run-integrity checks**. Hosted cost evidence is recorded in the operations document. MT05 used PR opt-in for the first hosted run because GitHub requires a new workflow to exist on the default branch before manual dispatch; manual/scheduled activation follows merge. See [survivor triage and enforcement decision](mutation-testing-mt04.md). Native execution uses the explicitly verified mutation-only MTP preview path because VSTest produced an invalid result; the normal native test runner is unchanged. Each produces a reviewable result and can be committed independently after repository-required reviews.

| ID | Deliverable | Completion criteria | Status |
| --- | --- | --- | --- |
| **MT01 — Compatibility and baseline** | Confirm stable package/tool versions and advisories; record current native/Jest discovery, representative duration and resource use. Spike one known change per layer in isolated test hosts/tool sandboxes. | Both runners can execute existing tests; a known killed mutation proves assertions run against mutated application code. Record exact versions, test counts, output paths and any blockers. Do not install incompatible versions with force flags or upgrade the app/framework as a workaround. | Complete (bounded scope) |
| **MT02 — Backend pilot** | Local tool manifest, test-project Stryker config, bounded TodoService scope and Bash launcher using the pinned SDK directory. | Repeatable nonempty result with killed/surviving/no-coverage/error counts, identifiable source locations and HTML/JSON reports. Test discovery, host cleanup and baseline correctness verified. Record VSTest/xUnit compatibility explicitly. | Complete (bounded scope) |
| **MT03 — Frontend pilot** | Frontend dev dependencies/lockfile, Stryker config, mutation-only Jest environment/config and Node-24 launcher. | Completion-guard pilot produces expected kills with real coverage mapping. Existing Jest tests and normal build still pass; no report collisions, removed assertions or lost Web APIs. | Complete (bounded scope) |
| **MT04 — Survivor triage and test improvements** | Review each pilot survivor; strengthen tests where behavior matters; log defects separately. Document equivalent/irrelevant cases with evidence. | Selected ownership/lifetime controls have meaningful assertions; every survivor is classified, and reruns demonstrate useful tests kill the intended mutations without implementation-mirroring assertions. Record baseline report and scope fingerprint. | Complete (bounded scope) |
| **MT05 — Optional CI and reporting** | Dedicated `workflow_dispatch` workflow with parallel backend/frontend jobs, isolated workspaces and reports; add a bounded default-branch schedule after the manual run works. Update component READMEs/reference/ignore rules. | Hosted jobs publish distinct artifacts and commit/tool/config identities; baseline/test-runner/empty-run errors fail visibly. Existing PR workflow and final required check stay unchanged. Compare elapsed time, runner minutes and actionable findings before expanding. | Complete (bounded scope) |
| **MT06 — Selective PR enforcement and expansion** | Decide whether to add a small changed-code check and expand to priority rules. Adopt a documented threshold only for stable, comparable scopes. | Several representative runs establish acceptable cost and reliability. Gate behavior is demonstrated with a deliberately detectable regression and a tool failure. Missing/zero-mutant or incomparable results cannot count as a pass. Keep a periodic clean full run of the agreed scope. | Complete (bounded scope) |

## CI cost, results and gates

For the first manual pilot, propose a **20-minute job cap per layer**, a small file/method allowlist and one mutation worker per job. These are initial operating budgets, not performance promises. Stop and narrow/investigate a pilot that exceeds them; do not increase timeouts indefinitely or launch both a large mutation worker pool and a large nested test-runner pool. Tune concurrency from actual CPU/memory and runtime evidence.

Baseline-test, build and runner errors must fail a mutation job from the start. Initially, surviving mutants produce findings without failing the normal PR check. Do not use blanket `continue-on-error` to hide tool failures. Later score enforcement belongs only in the mutation workflow or a deliberately introduced optional/required check, with an explicit adoption decision. Do not add the heavy scheduled job to the existing `build-and-test` dependency list.

Use tool-native coverage-based test selection only after pilot verification. Evaluate [StrykerJS incremental results](https://stryker-mutator.io/docs/stryker-js/incremental/) later; changed tests/config/dependencies must invalidate stale assumptions. Cache keys/baselines must identify source/test revision, scope, configuration, dependency locks and tool versions. Preserve PR versus default-branch cache isolation and run periodically without incremental reuse. For any changed-code selection, use a verified merge base and deliberately fall back to the bounded full scope when diff history or selection is missing; never report a zero-selection success.

For each layer separately, retain the raw JSON/HTML report, mutation scope/exclusions, commit/tool versions, baseline test count, generated/valid/killed/survived/no-coverage/timeout/error/ignored counts, wall time and runner minutes. Show native scores alongside the counts; do not average backend/frontend percentages or present them as line coverage. [Stryker’s result definitions](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/) count timeouts as detected and omit certain invalid mutants from scores, so an increasing timeout/error rate needs investigation rather than a stronger-quality claim.

For a survivor: decide whether there is observable behavior to protect, add the smallest behavioral test if missing, or justify equivalence/non-applicability. A survivor is not automatically a product defect. Keep review findings stable and link the relevant report/source location. Report generation/runtime errors separately from surviving mutants and unavailable coverage.

## Pilot files and future operational constraints

MT02/MT03 should introduce a backend-local tool manifest/config, `todo-frontend/stryker.config.mjs`, a mutation-only Jest environment/config, and `sh-scripts/run_backend_mutation_tests.sh` / `sh-scripts/run_frontend_mutation_tests.sh`. These pilot paths now exist; see component READMEs and the compatibility evidence for setup and executable commands. The backend manifest is `todo-backend/.config/dotnet-tools.json`. Confirm exact CLI/config schemas against selected releases before documenting executable commands. Retain ordinary tests and launchers.

MT05 adds [the separate mutation workflow](../../../../.github/workflows/mutation-tests.yml), artifact names `mutation-backend-<attempt>` / `mutation-frontend-<attempt>`, and narrowly scoped generated-output ignores. [Operational instructions](../../mutation-testing-operations.md) explain opt-in execution and provenance. Cache dependency downloads rather than mutated workspaces or app state. Keep source mutation in disposable tool sandboxes/test-owned copies; native mutants may be compiled in memory, so verify the selected tool’s cleanup rather than assuming sandbox behavior. Live development hosts are unnecessary and must not be restarted by mutation scripts.

Use existing fake push senders and isolated database fixtures. Mutation reports can embed source: store them as GitHub artifacts with existing access controls, not through an external Stryker dashboard. No email, production identity, external push credentials or new hosted service is needed. Review new dependency paths and retain R57’s unresolved audit-source limits; introducing Stryker does not close that finding.

## Verification and completion

This document is a plan based on current manifests/configuration, representative source/tests, CI and live upstream documentation checked December 10, 2026. Published pins and selected runtime compatibility are now recorded in the linked MT01 evidence. Those pilot scores/runtimes are not a whole-application baseline, an expected improvement or hosted CI evidence.

R62 is closed: both pilots run, survivors are triaged, reproducible scripts/configuration and reports exist, optional CI is verified, and the selective-gate decision is recorded (retain advisory scores). A change in scope, test host, runner version or report semantics requires revalidation. If either compatibility gate fails, retain normal CI and record the specific blocker before considering a runner/framework change.
