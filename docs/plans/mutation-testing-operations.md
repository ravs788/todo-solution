# Running mutation tests and reading results

[Plan](archive/mutation-testing/mutation-testing-plan.md) · [Survivor triage and gate decision](archive/mutation-testing/mutation-testing-mt04.md) · [Review item R62](../REVIEW.md#r62)

December 10, 2026. MT01–MT06 are complete for the agreed bounded scopes; hosted jobs and raw artifacts are verified. Mutation testing is separate from normal native/Jest/API/UI checks and from the proposed unified reporting hub (R67).

## Local execution

Prerequisites: pinned .NET SDK, Node 24, Python 3 and Git. Restore the backend tool with `cd todo-backend && dotnet tool restore`; install the frontend lockfile with Node 24 (`npm ci` in `todo-frontend`). From the repository root:

```bash
bash sh-scripts/run_backend_mutation_tests.sh
bash sh-scripts/run_frontend_mutation_tests.sh
```

The scripts use fresh `artifacts/mutation/<layer>/run.*` directories. They never restart development hosts. Native tests use isolated in-memory fixtures. Tool arguments may be forwarded for diagnosis, but changed arguments/scope require a new comparison; the summary hashes arguments without storing their raw values. Scores are advisory for the configured scopes: Basic TodoService mutations with 21 selected cases, and completion-guard mutations with three hook tests. Native Stryker uses preview MTP with coverage optimization off; standard native tests still use VSTest. No mutation result cache is reused.

### Frontend history scope

The optional local history run includes the completion guard and the undo/redo keyboard shortcuts. It has its own baseline and reports. From the repository root:

```bash
mkdir -p "$PWD/artifacts/mutation/frontend-history"
report_dir="$(mktemp -d "$PWD/artifacts/mutation/frontend-history/run.XXXXXX")"
(
  cd todo-frontend
  MUTATION_REPORT_DIR="$report_dir" bash ../sh-scripts/with_node.sh \
    node node_modules/@stryker-mutator/core/bin/stryker.js run stryker.history.config.mjs
) && python3 -B sh-scripts/check_mutation_report.py "$report_dir" --require-killed
```

Read the total and per-file scores in `mutation-report.html`. The optional GitHub workflow runs the completion-guard reference and the history profile as independent jobs. See [R82](../REVIEW.md#r82) for the local baseline and hosted acceptance criteria.

## GitHub execution

The separate [Optional Mutation Tests workflow](../../.github/workflows/mutation-tests.yml) supports:

- PR opt-in: add the `mutation-testing` label; adding it or pushing a new commit while it is present runs both layers. An unlabelled PR skips both jobs.
- Manual dispatch after the workflow exists on the default branch: Actions → Optional Mutation Tests → Run workflow, choose `both`, `backend` or `frontend`.
- Weekly full agreed scope on the default branch: Sunday 02:37 UTC / 08:07 IST, after merge. Scheduled delivery can be delayed by GitHub.

The mutation jobs run independently on Ubuntu 24.04 with one worker each, a 20-minute cap and read-only repository permissions. The backend selection also runs the full C# suite under the hand-authored coverage profile. Dependency downloads are cached for the mutation jobs. The workflow is separate from the normal required aggregate. Reports contain source and are retained within repository artifact access for seven days.

## Report identity and interpretation

Download `mutation-backend-<attempt>`, `mutation-frontend-<attempt>` and `mutation-frontend-history-<attempt>` from the Actions run. Each contains `runner.log`, tool HTML/JSON and report summaries. The hand-authored C# coverage report is in `coverage-backend-hand-authored-<attempt>`. The mutation JSON summary includes tested Git commit (PR checkout usually tests the merge commit), dirty-state indicator, UTC time, workflow run ID, tool/runtime/Python versions, reported test count where available, invocation hash, scope fingerprint and raw report SHA-256. A missing runner test inventory is `null`; consult the dry-run log. The scope fingerprint covers component sources, tests, configuration, lockfile and shared inputs. Revalidate when those inputs change.

Keep layer counts separate; mutation scores are not line coverage. Local final native result is 52 killed among 52 executed (plus 33 ignored records); frontend is 18 killed and two reviewed equivalent survivors. See triage for scope and survivor evidence. These are bounded results, not an application-wide quality score.

Tool/build/baseline failures propagate. The checker rejects missing, duplicate, empty, incomplete and invalid-only reports, and requires a killed known-detectable mutant in each fixed scope. These integrity checks are mandatory even while scores are advisory. On failure inspect `runner.log` and tool logs; an early install failure may have no mutation artifact, which is not a successful empty run. Do not bypass the checker, suppress survivors, or increase timeouts without investigating the cause.

## Hosted verification

[Optional workflow run 48545647781](https://github.com/ravs788/todo-solution/actions/runs/48545647781) passed on December 10, 2026 for PR head `86e5f93`, testing clean merge commit `faa95244eb42f69bc9ce17b83672672aa5e0e995` against main `9ba5b4e`. Both downloaded artifact sets contain HTML/JSON, runner logs and summaries; raw report SHA-256 values were independently recomputed and matched. Backend report has 21 selected tests, 52 killed and 33 ignored records. Frontend has three tests, 18 killed and the same two triaged survivors. No timeout/runtime/compile error records occur in either selected-file report.

| Layer | Tool / runtime | Mutation step | Whole job | Scope fingerprint |
| --- | --- | --- | --- | --- |
| Backend | Stryker.NET 5.2.0 / SDK 10.0.404 | 2m07s | 2m29s | `e701bf4234b6088fe2dfca3ef3bb1297c79d9d70bf9c4f3fbdf1c2f9c83769e2` |
| Frontend | StrykerJS 10.1.1 / Node 24.22.3 | 3s | 17s | `951267aa55a73f2676146902310288fe27fea8b449086469071cb41db75e2b3e` |

Workflow elapsed time was 2m35s; summed job duration was 2m46s (about 2.77 runner minutes before any billing rounding). This is observed occupancy, not a charge or future performance promise. Backend NuGet download cache was cold. Local final native mutation execution was 3m59s; different host resources prevent treating this as a controlled speedup. Both scopes fit the 20-minute cap; no memory/CPU profile or large-scope reliability claim is made. The simultaneous opened/labeled events cancelled an initial duplicate run via the configured concurrency policy; only the completed run supplies evidence.

[Normal PR smoke run 48545647032](https://github.com/ravs788/todo-solution/actions/runs/48545647032) also passed all jobs and its aggregate: native 137 passed; Jest 188 passed with one existing skip across 29 suites; API smoke one passed; UI smoke one passed; lint/build/combined publish checks succeeded. This is the configured smoke selection, not a full browser regression run.

The repeated local runs plus this hosted run support the MT06 decision to keep scores advisory, without a required changed-code/score gate or broader source expansion. R62 is complete for this adoption; preview runner/dependency-source limitations remain documented. Manual and schedule activation on the default branch follows merge; the opt-in PR verified the same job definitions before merge. Those default-branch triggers have not themselves run. R67 unified reporting remains open.
