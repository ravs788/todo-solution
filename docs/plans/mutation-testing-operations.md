# Running mutation tests and reading results

[Plan](mutation-testing-plan.md) · [Survivor triage and gate decision](mutation-testing-mt04.md) · [Review item R62](../REVIEW.md#r62)

December 10, 2026. Optional CI implementation is ready; hosted verification is pending. Mutation testing is separate from normal native/Jest/API/UI checks and from the proposed unified reporting hub (R67).

## Local execution

Prerequisites: pinned .NET SDK, Node 24, Python 3 and Git. Restore the backend tool with `cd todo-backend && dotnet tool restore`; install the frontend lockfile with Node 24 (`npm ci` in `todo-frontend`). From the repository root:

```bash
bash sh-scripts/run_backend_mutation_tests.sh
bash sh-scripts/run_frontend_mutation_tests.sh
```

The scripts use fresh `artifacts/mutation/<layer>/run.*` directories. They never restart development hosts. Native tests use isolated in-memory fixtures. Tool arguments may be forwarded for diagnosis, but changed arguments/scope require a new comparison; the summary hashes arguments without storing their raw values. Scores are advisory for the configured scopes: Basic TodoService mutations with 21 selected cases, and completion-guard mutations with three hook tests. Native Stryker uses preview MTP with coverage optimization off; standard native tests still use VSTest. No mutation result cache is reused.

## GitHub execution

The separate [Optional Mutation Tests workflow](../../.github/workflows/mutation-tests.yml) supports:

- PR opt-in: add the `mutation-testing` label; adding it or pushing a new commit while it is present runs both layers. An unlabelled PR skips both jobs.
- Manual dispatch after the workflow exists on the default branch: Actions → Optional Mutation Tests → Run workflow, choose `both`, `backend` or `frontend`.
- Weekly full agreed scope on the default branch: Sunday 02:37 UTC / 08:07 IST, after merge. Scheduled delivery can be delayed by GitHub.

The two jobs run independently on Ubuntu 24.04 with one mutation worker each, a 20-minute cap and read-only repository permissions. Dependency downloads are cached; mutated workspaces, app state and reports are not. There is no dependency from the normal required aggregate. No external dashboard upload occurs. Reports contain source: retain them within repository artifact access, with seven-day retention.

## Report identity and interpretation

Download `mutation-backend-<attempt>` and `mutation-frontend-<attempt>` from the Actions run. Each contains `runner.log`, fresh run directories, tool HTML/JSON, `summary.json` and `summary.md`. The job summary shows counts by status. The JSON summary includes tested Git commit (PR checkout normally tests the merge commit), dirty-state indicator, UTC time, workflow run ID, exact tool/runtime/Python versions, reported test count where available, invocation hash, scope fingerprint and raw report SHA-256. A missing runner test inventory is `null`, not a claimed zero-test baseline; consult the dry-run log. The fingerprint includes component source/tests/config/lockfile plus shared fixture and launcher/checker inputs. It is a reproducibility identifier, not a security signature. Deleting or changing relevant files/configuration/versions requires revalidation.

Keep layer counts separate; mutation scores are not line coverage. Local final native result is 52 killed among 52 executed (plus 33 ignored records); frontend is 18 killed and two reviewed equivalent survivors. See triage for scope and survivor evidence. These are bounded results, not an application-wide quality score.

Tool/build/baseline failures propagate. The checker rejects missing, duplicate, empty, incomplete and invalid-only reports, and requires a killed known-detectable mutant in each fixed scope. These integrity checks are mandatory even while scores are advisory. On failure inspect `runner.log` and tool logs; an early install failure may have no mutation artifact, which is not a successful empty run. Do not bypass the checker, suppress survivors, or increase timeouts without investigating the cause.

## Hosted verification

Pending: run the opt-in draft PR, inspect both raw reports/provenance and normal PR checks, record elapsed/job time and runner cost separately. Manual and schedule activation on the default branch follows merge; an opt-in PR validates the same job definitions before merge. No hosted success is claimed yet.
