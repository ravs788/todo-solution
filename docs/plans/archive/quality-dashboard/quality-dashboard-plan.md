# Quality metrics dashboard plan

> Archived December 10, 2026 after QD01–QD05 completion. Use the [current dashboard guide](../../../../quality-dashboard/README.md); [verification evidence](../../../../quality-dashboard/VERIFICATION.md) records activation and scope limits.

[Documentation](../../../README.md) · [Review item R67](../../../REVIEW.md#r67) · [Mutation operations](../../mutation-testing-operations.md)

Prepared December 10, 2026. **Status: QD01–QD05 complete for the coverage/mutation dashboard.** [Completion evidence](../../../../quality-dashboard/VERIFICATION.md) records real source imports, durable writes/replay/concurrency, hosted download and headed UI verification. Delivery uses a downloadable HTML artifact/job summary, local sync/view launchers and `quality-history`. Automatic default-branch workflow activation awaits PR #50 merge. Execution pass-rate/Allure work remains separate R67 scope.

## Dashboard view

Start with six independent cards, without averaging scores between layers or metric types:

| Metric | Existing source | Calculation |
| --- | --- | --- |
| Backend line coverage | `code-coverage-backend` artifact, Cobertura XML | lines covered / lines valid × 100 |
| Backend branch coverage | Same Cobertura report | branches covered / branches valid × 100 |
| Frontend line coverage | `code-coverage-frontend`, `coverage-summary.json` | covered / total from `total.lines` |
| Frontend branch coverage | Same JSON summary | covered / total from `total.branches` |
| Backend mutation score | `mutation-backend-<attempt>`, validated Stryker report and provenance | detected / valid × 100 |
| Frontend mutation score | `mutation-frontend-<attempt>`, validated Stryker report and provenance | detected / valid × 100 |

Each card shows latest eligible score, change from the previous eligible run in percentage points, a chart/table for the last five runs (latest completed attempt per run), historical min/max with dates and links, sample count, and “history since” date. Show numerator/denominator and scope alongside the percentage. With fewer than five records, show the real count; never invent earlier runs. Current verified mutation results are 100% backend (52/52) and 90% frontend (18/20), each for its bounded scope, not whole-application mutation coverage. These observations are not a fabricated five-run baseline.

Filters select branch/PR, metric, layer and compatible scope/tool profile. The default view should use the default branch; PR results remain separate, with an explicitly labelled optional comparison to their base. Coverage and mutation may run on different schedules: each card shows its own timestamp, workflow and freshness rather than suggesting all six describe the same commit. Execution pass/fail, skips, retries and durations can join the report hub later without redefining score metrics.

## History rules

Persist compact immutable records beyond raw artifact expiry. “Historical min/max” means all eligible records since collection began for the selected series, not merely the five displayed runs or currently downloadable artifacts. Missing earlier data must be disclosed; backfill only from authentic reports with verified run provenance. Expired raw report links should lead to the run and indicate report expiry; retain numerical history.

Use stable metric-series identities: repository, branch/PR, layer, metric, suite/environment, scope policy version and tool/version profile. Keep raw source/config/test fingerprints and commit IDs as per-run provenance. **Do not use the existing whole-component `scopeFingerprint` as the series key**: normal source/test changes alter it, but following their impact is the purpose of a trend. Change the policy/profile when mutation files/operators/test selection or coverage inclusion/exclusion semantics change; retain the previous series for comparison with a visible baseline boundary. Code changes within a compatible policy remain in the same series. The original one-test native pilot and the expanded 21-case scope must not silently share a series.

Identify a workflow run by repository + workflow + run ID, with attempt numbers retained for audit. For each series, the latest completed rerun attempt is authoritative for that run; superseded attempts remain inspectable but do not count again toward the five-run window or min/max. Order runs by source start time with stable IDs as tie-breakers, not by report ingestion order. Late completion must not overwrite newer history. Concurrent publishers need serialization plus idempotent read/merge/write and retry on a history revision conflict; concurrency cancellation alone must not discard a completed result.

Record failed, cancelled, skipped, unavailable and invalid states explicitly. The five-run view includes gaps for those states, rather than silently selecting five successes. Only validated metric records enter min/max and percentage-point calculations. A complete valid layer report can remain visible when another layer fails, with both the layer validity and overall workflow failure shown. Missing or zero denominators are unavailable, never zero or 100%. If an authoritative rerun is invalid, do not quietly substitute its older attempt in statistics. Display unrounded counts; round only rendered percentages.

For [Stryker mutation scores](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/), detected = killed + timeout; valid = detected + survived + no coverage. Keep timeout, runtime/compile error and ignored counts visible; an apparent score increase driven by timeouts must not imply stronger assertions. Retain the current integrity checks and reviewed equivalent survivors without suppressions. Cobertura and Jest percentages use their own denominators, with nonzero and range validation. If multiple native reports appear, aggregate only proven nonoverlapping compatible scopes with established tooling; otherwise reject ambiguous input.

## Storage and report technology

Use a small versioned JSON record schema with counts, derived score, validity/status, metric-series identity, source-run/attempt/commit/time/link, tool/runtime, policy version and source-report digest. It should support schema validation, safe migrations and local import/render. Python 3 stdlib can parse existing XML/JSON and produce deterministic summaries without introducing another test framework or hosted database. A static HTML/CSS/JavaScript dashboard with accessible SVG trends and a table fallback can read the same data; preserve the application’s softer pastel palette and light/dark styling without modifying the product UI.

Proposed durable store: a dedicated repository data branch such as `quality-history`, containing compact reviewed-schema records only. This is separate from application branches and the in-memory application database. The dashboard should not rely on seven-day [GitHub artifacts](https://docs.github.com/en/actions/tutorials/store-and-share-data), disposable runner storage or evictable dependency caches for its all-history statistics. An access-controlled object store is an alternative if repository history growth or access requirements justify one later. Store no source-bearing raw reports, credentials or account/test payloads in metric history. Archive/schema-migrate deliberately rather than pruning away the records needed for historical extrema.

Recommended first delivery: downloadable dashboard artifact plus a GitHub job summary, generated from durable history. A permanent hosted URL can publish the same static bundle later, after the user selects the location and visibility. Creating a data branch, workflow write permissions and deployment configuration belong to implementation; none is enabled by this plan. A hosted report must respect source/report visibility; do not assume a private repository implies private website hosting.

Allure remains a candidate for execution reports within the hub. [Allure 3 history](https://allurereport.org/docs/history-and-retries/#allure-report-3) uses a persisted JSONL file for test-launch trends. That does not by itself establish the six requested coverage/mutation cards or all-history extrema. Keep a dedicated metric schema/summary and link compatible native reports; pilot any Allure custom integration rather than reclassifying coverage/mutation scores as test results. Allure adapter/version compatibility remains part of R67’s broader scope.

## CI integration and trust

Preserve existing backend/frontend/API/UI parallel jobs and required aggregate. Add metric-export steps to the report-owning jobs without rerunning test suites. Mutation summaries already provide identity and counts; coverage needs equivalent compact exports. A reporting failure is visible separately and must never turn a failed test job green. An absent optional mutation run stays “not run”, not a reused current result.

Separate read-only PR report generation from a serialized trusted history writer. PR jobs must not receive write credentials for durable history. If a completion-triggered publisher is used, run only trusted default-branch publisher code, verify source repository/workflow/event/ref/run/attempt and artifact provenance, validate and size-limit data, and never execute scripts/HTML supplied by a PR artifact. Escape strings and allowlist run/report link destinations in generated HTML. Restrict write permission to the history publisher job; do not grant it to existing test jobs. Establish a deliberate trusted policy for retaining PR histories as well as default-branch histories. No third-party upload or public deployment is implicit.

## Milestones

[Current collector commands](../../../../quality-dashboard/README.md) describe QD01’s local import/history contract and limits. The local renderer and [CI collector/publisher](../../../../quality-dashboard/CI.md) are implemented; hosted verification is tracked in QD05.

| ID | Deliverable | Acceptance | Status |
| --- | --- | --- | --- |
| QD01 | Versioned metric records, scope profiles, native/Jest/Stryker parsers and authentic sample imports | Counts reconcile with raw reports; invalid/zero/ambiguous data rejected; provenance retained; old pilot and current scopes separated. | Complete |
| QD02 | Local history merge and static dashboard | Last five runs, min/max over all eligible history, gap states, dates/counts, filters and run links work; duplicate/late/rerun data deterministic; fewer than five honest. | Complete |
| QD03 | Durable CI collection and history publisher | History survives raw artifact expiry; parallel completions lose no data; reprocessing is idempotent; PR inputs cannot execute publisher code or modify protected/application branches. Existing tests remain parallel and failures visible. | Complete |
| QD04 | Delivery at the chosen location | Downloadable bundle or approved hosted URL, light/dark pastel styling, accessible keyboard/table view, stale/expired report indicators and documented local usage. | Complete |
| QD05 | Hosted validation and R67 metrics acceptance | Verify real independent coverage/mutation runs, one controlled unavailable record, rerun deduplication and history retrieval across runs; report generation cost recorded. Full R67 closure additionally requires its execution-report integration. | Complete; default-branch activation follows merge |

Verify parsers/history with focused fixtures covering valid scores, zero denominators, malformed/missing reports, superseded attempts, more than five runs where an older run supplies an extreme, policy transitions and concurrent/late arrivals. UI verification should use headed Playwright CLI under the active instructions. Any new native parser test runner outside the existing mutation exception needs an applicable execution exception; existing suite results must not be represented as testing this future implementation.

## Delivery decisions

Implementation selects downloadable HTML artifacts/job summaries and the `quality-history` data branch. Only verified default-branch sources persist. PR previews are read-only snapshots of default-branch history, explicitly separate from PR quality claims. Permanent hosted deployment is outside this delivery; no new website is published. Compare-and-swap updates serialize appends without a global Actions queue that could discard pending events.
