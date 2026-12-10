# Mutation testing: compatibility and initial pilots

[Plan](mutation-testing-plan.md) · [R62](../../../REVIEW.md#r62) · [Backend](../../../../todo-backend/README.md#mutation-compatibility-pilot) · [Frontend](../../../../todo-frontend/README.md#mutation-compatibility-pilot)

December 10, 2026; branch `feat/mutation-testing`, based on `9ba5b4e`. MT01 compatibility and the bounded MT02/MT03 pilots are implemented locally. MT04 survivor triage, MT05 optional CI and MT06 enforcement decisions remain pending. No workflow changes or mutation score release gate are included.

## Tooling and isolation

- Backend-local `dotnet-stryker` **5.2.0**, SDK **10.0.404**, `net10.0`, xUnit **3.2.2**. The normal VS adapter remains **4.0.2** and `TestingPlatformDotnetTestSupport=false` is unchanged.
- Frontend-local `@stryker-mutator/core` and `@stryker-mutator/jest-runner` **10.1.1**, Node **24.23.0**, existing Jest/babel-jest/jsdom **30.5.2**. Exact pins and lockfile retained.
- Reports use fresh ignored `artifacts/mutation/{backend,frontend}/run.*` directories. One mutation worker per layer; no live app or shared browser session is needed. Python 3 performs report validation.

## Observed results

These are **selected pilot results, not whole-application mutation scores**. Compare counts only within the same tool/configuration/test selection.

| Run | Scope | Result |
| --- | --- | --- |
| Backend default mutation launcher | Basic mutations in TodoService, only the existing TodoServiceTests fact; preview MTP, coverage optimization off | **16 killed / 36 survived / 0 timeout** among 52 executed mutants; tool score **30.77%**, about **25 seconds**. JSON also retains 33 ignored records in the selected file. Earlier generation diagnostics include other filtered/compile-error candidates; do not combine them with the executed denominator. |
| Frontend default mutation launcher | Completion guard and its three existing Jest tests, per-test mutation coverage | **18 killed / 2 survived / 0 timeout / 0 error**, tool score **90%**, about **4 seconds**. |
| Existing native suite | Standard Release VSTest invocation | **136 passed**, no skipped/failed tests. |
| Post-pilot native cleanup check | Standard Debug VSTest without rebuilding after the final pilot | **136 passed** (same cases, not an additional 136 distinct tests). |
| Existing Jest suite after clean install | All 29 existing suites with coverage | **188 passed / 1 existing skip**. |
| Normal frontend lint/build | Vite production build | Passed; existing unused-variable lint warnings retained. |
| Report validator regression checks | Nine stdlib tests | **9 passed**: valid output, missing/empty output, invalid/incomplete states, duplicate reports and missing canary kill. |
| Public frontend audit | New lockfile, including mutation dev dependencies | **0 findings** after scoped matcher/query-parser fixes; the first install introduced 5 moderate affected package entries. R57 remains separate. |

The native pilot kills the ownership equality changes in List/Find and the Find `&&` to `||` mutation. Those assertions establish actual mutant activation. The native test subset does not exercise all TodoService behaviors; its 36 survivors are a triage input, not proof that the full native suite misses 36 defects. With native mutation coverage disabled, zero reported NoCoverage is not evidence of complete line coverage.

The frontend survivors change the initial mounted ref from true to false and replace an empty effect dependency array with a constant-string dependency. The effect still sets mounted true before current event-based callers use the guard, and a constant dependency remains stable across renders. These are candidates for semantic equivalence in the current usage. Keep the original report and confirm that reasoning during MT04; do not add assertions tied to implementation details or suppress operators simply to reach 100%.

## Compatibility corrections and failure evidence

Stryker’s Babel 8 parser initially auto-loaded Jest’s Babel 7 presets. Renaming the unchanged preset config to `babel.jest.config.cjs` and explicitly selecting it in Jest isolates the two compilers; no framework/compiler upgrade was made to the application tests. The mutation environment uses `mixinJestEnvironment` with the existing Fetch/TextEncoder environment; its absolute resolved path works inside the sandbox.

Native VSTest coverage capture failed. Disabling coverage capture produced **0 killed / 52 survived**, including known ownership mutations; that result is **invalid for test-quality conclusions**. This matches the upstream [xUnit v3/VSTest issue](https://github.com/stryker-mutator/stryker-net/issues/3117). The explicitly tested [preview MTP runner](https://stryker-mutator.io/blog/stryker-net-mtp-runner/) detects these mutations. Only the mutation config selects MTP; normal native tests and CI retain VSTest. Preview stability and native coverage optimization must be rechecked before broader adoption.

A deliberate frontend zero-file selection returned tool success with a NaN score. The wrapper correctly failed it. Both pilot wrappers now require a fresh nonempty report with completed valid mutants and at least one killed canary; applying that guard to the invalid native report also fails. This establishes compatibility, not an arbitrary quality threshold. Report/tool/baseline failures are not hidden by `continue-on-error`.

## Reproduce

From `todo-backend`, install the local tool once:

```bash
dotnet tool restore
```

Then from the repository root, with Python 3 available:

```bash
bash sh-scripts/with_node.sh npm --prefix todo-frontend ci
bash sh-scripts/run_backend_mutation_tests.sh
bash sh-scripts/run_frontend_mutation_tests.sh
python3 -m unittest discover -s sh-scripts/tests -p 'test_mutation_report.py'
```

These are bounded pilot launchers. Custom mutation/test-selection overrides must retain the known-detectable case or the canary check can fail intentionally. Expand via a reviewed configuration change, not by weakening the guard.

## Evidence and limits

Final logs: `/private/tmp/todo-mutation-backend-final.log`, `/private/tmp/todo-mutation-frontend-final.log`, `/private/tmp/todo-mutation-jest-final.log`, `/private/tmp/todo-mutation-native-baseline.log`, `/private/tmp/todo-mutation-native-post-pilot.log`, `/private/tmp/todo-mutation-frontend-build.log`, `/private/tmp/todo-mutation-clean-ci.log`, `/private/tmp/todo-mutation-report-tests.log`. Local reports: `artifacts/mutation/backend/run.D7Nf9Z/reports/mutation-report.{json,html}` and `artifacts/mutation/frontend/run.BRDXWA/mutation-report.{json,html}`. Generated reports are not committed and later runs choose new directories.

Known failures remain in the initial frontend/native pilot logs and the invalid native report under `artifacts/mutation/backend/run.miwdkR`. No timeouts/errors are relabelled as killed assertions. Existing application services were not restarted. Public registry metadata and runtime compatibility were verified for the installed pins; no full .NET tool dependency advisory scan or package-signature certification is claimed. NuGet installation reported skipped signature verification; no TLS/signature bypass option was added by these scripts. No internal-registry audit or external dashboard upload was performed. Native execution was explicitly authorized for these pilots and baselines.
