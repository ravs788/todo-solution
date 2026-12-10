# Quality dashboard completion evidence

[Dashboard usage](README.md) · [CI operation](CI.md) · [PR #50](https://github.com/ravs788/todo-solution/pull/50)

December 10, 2026. QD01–QD05 are implemented and verified for the six coverage/mutation series. Delivery is a downloadable offline HTML bundle and local sync/view commands. Automatic completion-triggered publishing becomes active when PR #50 is merged; no permanent website is deployed. Test execution/pass-rate/Allure integration remains separate R67 work, and native Windows verification remains R73.

## Real source runs

| Run | Source | Recorded result |
| --- | --- | --- |
| [48560755312](https://github.com/ravs788/todo-solution/actions/runs/48560755312) | Default-branch regression | Backend lines 732/892 and branches 270/438; frontend lines 895/1062 and branches 581/821 |
| [48568880988](https://github.com/ravs788/todo-solution/actions/runs/48568880988) | Both mutation layers | Backend 52/52 detected; frontend 18/20 detected, including the same two reviewed equivalent survivors |
| [48571330934](https://github.com/ravs788/todo-solution/actions/runs/48571330934) | Backend-only mutation selection | Backend 52/52; frontend deliberately skipped and recorded as a gap |
| [48572592288](https://github.com/ravs788/todo-solution/actions/runs/48572592288) | Frontend-only mutation selection | Frontend 18/20; backend skipped |
| [48572719226](https://github.com/ravs788/todo-solution/actions/runs/48572719226) | Independent frontend-only selection | Frontend 18/20; backend skipped |

These genuine runs share tested main commit `20b30437c01cfdd1b2333b0defc0757de8c48365` and reviewed compatible policy fingerprints. The source suites ran normally; dashboard collection itself reuses reports. There are four real mutation runs per layer and one coverage run, not five invented observations. Deterministic synthetic seven-run fixtures separately verify the five-run cap and extrema outside that window.

## Durable history and concurrency

The data branch is [quality-history](https://github.com/ravs788/todo-solution/tree/quality-history), storing compact validated `history.json` only. Its observed progression:

- `419f31c33f591b7ab1146bf3dc116bc2c2b2252f`: six metric records from coverage plus both mutation layers. Identical replay returns unchanged commit/`historyChanged: false`.
- `e8a212a592ee69e2953ae4cd2a49e4b89bd06bc9`: eight records after the backend-only selection, preserving the earlier frontend score and showing the new skipped attempt.
- Two overlapping collector processes imported the independent frontend selections: `df27d2cb5bf399e27431c905d5668ee9afff1c80` retained ten records; `c78f7aca5df682d872cde83a3c5e06bef863816c` retained twelve. Both processes exited zero with no integrity issues, preserving both source runs. Forced-conflict retry behavior is also covered deterministically in focused tests; no claim is made that a real conflict response was observed during this particular overlap.

Original test reports retain seven-day expiry; compact numerical records live independently in Git. A focused expiry/replay case prevents downloading previously recorded artifacts and verifies that scores survive. Actual seven-day waiting was not performed. Corrupt history fails instead of resetting; immutable-attempt conflicts and changing policies require explicit review/migration.

## Hosted download verification

[Quality Dashboard run 48572454848](https://github.com/ravs788/todo-solution/actions/runs/48572454848) passed on PR head `4f26350`:

- 41 focused checks passed on the hosted Python environment.
- Read-only preview ran with Actions read / Contents read; the write job correctly skipped for the PR.
- Downloaded `quality-dashboard` contains only `index.html`, `history.json`, `collection.json` and `summary.md`.
- Bundle `history.json` exactly matches the immutable Git blob at its recorded commit `e8a212a592ee69e2953ae4cd2a49e4b89bd06bc9`; it includes the real skipped frontend layer without losing its earlier score.
- Workflow elapsed time: 30 seconds. Verify job 11 seconds, preview job 15 seconds; about 0.43 summed runner minutes before billing rounding. These are observed timings, not a charge or general performance promise.

The same writer used by the future default-branch job was exercised locally against the real GitHub API with an authenticated maintainer. The default-branch workflow_run/manual event and its CI-token write role have not run before merge; do not infer that activation from the successful read-only PR preview. New default-branch report completions will trigger publishing after merge.

[Normal PR smoke run 48572454919](https://github.com/ravs788/todo-solution/actions/runs/48572454919) passed all jobs and the required aggregate: 137 native tests, 188 Jest tests with one existing skip across 29 suites, one API smoke and one UI smoke. This is smoke selection, not a new full browser regression claim.

## Headed UI and focused checks

Headed Chrome through Playwright CLI passed the reusable checks for historical extrema beyond five rows, latest reruns/gaps, filters/ref/policy separation, disconnected chart gaps, theme persistence/table consistency, keyboard toggle, mobile overflow, escaped report text, expired raw artifacts and empty history. The downloaded hosted bundle was then checked in the same owned session: six main-branch series, genuine run IDs, retained 90% frontend mutation score beside its skipped latest attempt, raw retention metadata and both themes. Screenshot evidence remains ignored under `artifacts/quality-dashboard/hosted-{light,dark}.png`; the dark capture was visually inspected. Browser and temporary fixture/artifact servers were closed without touching app services.

Local/hosted focused checks cover provenance, malformed/unsafe reports, bounded selective decompression, missing and expired artifacts, policy drift, idempotence, immutable conflicts, corrupt history, simulated CAS races and PR write rejection. Actionlint, 17-pair launcher inventory and documentation-link checks pass. No source-based assertion of comprehensive application coverage or Windows runtime execution is made.


## Playwright execution extension · December 10, 2026

The current dashboard extends the completed six-metric baseline with separate API/UI pass-rate/result cards. Authentic regression run 48560755312 reports API **17 passed / 0 failed / 3 skipped**, duration **2.85987 s**; primary UI **47 passed / 0 failed / 1 skipped**, duration **122.246273 s**. Both have zero flaky cases/retries and 100% among ordinary executed tests. The data remains attributed to that full default-branch run, not the smaller PR smoke selection.

Local read-only sync produces eight series/fourteen compact records while preserving the existing twelve records. **55 focused checks pass**, including retry/final outcome discrepancies, expected failures, interrupted/unexecuted cases, setup errors, duplicate/mixed/sharded reports, statistic reconciliation and adding new series without refetching expired retained coverage. Headed CLI checks passed synthetic failed/flaky/skip cards and the actual 17/47-pass cards, execution filtering and mobile overflow. `artifacts/quality-dashboard/playwright-results.png` was visually inspected; owned browser/server were closed and an unrelated session preserved. No application suite was rerun to parse historical results. Implementation commit: `fcb7e34`.


### Hosted extension verification

[Quality Dashboard run 48578672801](https://github.com/ravs788/todo-solution/actions/runs/48578672801) passed all 55 focused checks and the read-only PR preview. Its downloaded bundle contains only `index.html`, `history.json`, `collection.json` and `summary.md`, with eight series/fourteen records and no collection issues. Bundle history exactly matches recorded durable commit `c29c5024731aa8a86e97e4e5b863d2b036be11ac`; all twelve earlier records remain unchanged. The two additional records preserve the authentic API/UI counts above. The PR write job correctly skipped; default-branch automation still activates after merge.

[PR smoke run 48578672978](https://github.com/ravs788/todo-solution/actions/runs/48578672978) passed its aggregate and all jobs: 137 native tests, 188 Jest tests/one existing skip, one API smoke and one UI smoke. These smoke tests remain distinct from the full-regression results displayed on the dashboard. Execution cards for native/Jest and Allure aggregation remain R67; Windows runtime validation remains R73.
