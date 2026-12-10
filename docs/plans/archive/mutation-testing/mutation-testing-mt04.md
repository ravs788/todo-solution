# Mutation survivor triage and enforcement decision

[Plan](mutation-testing-plan.md) · [Initial compatibility](mutation-testing-mt01.md) · [R62](../../../REVIEW.md#r62)

December 10, 2026, `feat/mutation-testing`. MT04 is verified locally and in optional CI. [Operational evidence](../../mutation-testing-operations.md#hosted-verification) records hosted results, provenance and timing.

## Native survivor disposition

The same Stryker.NET 5.2.0 Basic/TodoService scope progressed from **16 killed / 36 survived** with one test, to **42 killed / 10 survived** using 19 existing relevant service/HTTP/reorder cases. Final selection has **21 cases**: the new persisted-field fact and the existing tag-association/reuse fact were added. No production code, mutation operators or mutant exclusions changed.

The final local run has **52 killed / 0 survived / 0 timeout / 0 runtime error** among executed mutants (100% for this scope). The selected-file JSON also retains 33 ignored records; these do not enter that denominator. Instrumentation logs describe other excluded/compile-error candidates; do not add those to the executed result.

| Original survivor disposition | Count | Original report IDs |
| --- | ---: | --- |
| Existing HTTP/reorder test selection | 26 | `206`, `216`, `217`, `218`, `219`, `222`, `225`, `226`, `229`, `231`, `232`, `233`, `234`, `238`, `241`, `242`, `243`, `244`, `245`, `246`, `247`, `248`, `249`, `250`, `252`, `257` |
| Existing tag association/reuse test | 2 | `228`, `260` |
| New completion/explicit metadata persistence test | 6 | `210`, `220`, `221`, `223`, `224`, `230` |
| Intermediate reorder persisted-read assertion | 2 | `251`, `253` |

All 36 original survivor IDs/replacements were matched against the final report and are killed. IDs are meaningful only with these pinned tools/source locations; use report replacement/location and fingerprints when versions change.

The reorder test previously accepted the transformed in-memory response and a later operation that restored the original order; it never checked the intermediate persisted reversal. It now reads back the full reversal before another mutation. The new service fact checks that creating a completed task and explicitly changing activity type, end date and priority persist in storage. The remaining selection omissions were handled by existing tests rather than duplicate new cases. R68/R69 record these test defects and their resolutions.

Local final native report: `artifacts/mutation/backend/run.1U2wF8/reports/mutation-report.json`, log `/private/tmp/todo-mutation-mt04-final.log`, scope fingerprint `022d3f0c732374ac9212e51dd5ad645fe9e1d989f9970f9c97581791f86ac550`. The source tree was dirty during this local run; its provenance says so. Normal source/config/test changes require a fresh run.

## Frontend survivor disposition

The completion-guard scope retains **18 killed / 2 survived / 0 timeout / 0 error**. Rerunning without per-test coverage filtering gives the same result, so related-test selection does not explain these survivors.

| Mutation | Disposition and evidence |
| --- | --- |
| Initial mounted ref `true` → `false` | Accepted as equivalent for the current post-effect event-based form callers: effect setup sets mounted true before those consumers use the guard. This does not claim equivalence for a future caller that invokes it during render/layout before passive effects. Revisit if that usage becomes supported. |
| Effect dependencies `[]` → a one-element constant-string array | Equivalent dependency stability: React compares the same primitive dependency on successive renders. It does not add a changing input or alter unmount cleanup. |

Keep both mutations visible in raw HTML/JSON reports. No operator disable, score-only assertion or suppression is added. Existing URL/session/unmount behavior is asserted; no product change was justified by these two survivors. Local no-filter report: `artifacts/mutation/frontend/run.ZEw4ep/mutation-report.json`; default-selection rerun: `artifacts/mutation/frontend/run.2IAHtp/mutation-report.json`.

## MT06 decision: advisory scores, mandatory run integrity

**Retain advisory mutation scores for the bounded TodoService/guard scope. Do not add a required PR score or changed-code gate now.** This is the enforcement decision for this adoption, not an unfinished score threshold.

Reasons: native execution still depends on a preview MTP integration; the frontend has reviewed equivalent survivors; scopes/mutator sets are small and not comparable to whole-application coverage. Existing examples demonstrate why increasing a score by suppressing mutants or asserting implementation details would be misleading. New priority files can be added later with their own scope/version baseline and cost measurements.

Runner/build/baseline failures, missing/ambiguous/empty/incomplete reports and failure to kill a known-detectable mutation **must fail** the optional job. The report-validator tests and real zero-file/all-survived experiments prove those integrity failures are rejected. Surviving mutants themselves do not fail the job. No blanket continue-on-error, incremental result reuse or weakened normal check is introduced.

The optional workflow runs full agreed scopes with a PR-label opt-in; manual and weekly default-branch triggers become available after merge. Both layers have separate jobs, a 20-minute cap and one mutation worker. Reports include counts, tool/runtime, tested commit, dirty-state indicator, configuration/source/test fingerprint, invocation hash and raw report hash. Local runs are not billed runner minutes; hosted timing evidence is recorded only after execution. Normal PR/native/Jest/API/UI checks and the existing aggregate remain independent.
