# MT04–MT06 — Triage and enforcement decisions

[Plan](mutation-testing-plan.md) · [Hosted evidence/current operations](../../mutation-testing-operations.md#hosted-verification)

Verified December 10, 2026. Backend selection expanded from one to **21 relevant cases**, adding persisted-field assertions and intermediate persisted reorder readback. Final Basic/TodoService result: **52 killed / 0 survived / 0 timeout/error**; 33 ignored report records remain outside the executed denominator. All 36 original survivors were matched and killed without changing production code/operators or adding exclusions. Test defects are retained as [R68](../../../REVIEW.md#r68) and [R69](../../../REVIEW.md#r69).

Frontend remains **18 killed / 2 survived**, including without coverage filtering. Both survivors stay visible:

- Initial mounted ref `true` → `false`: effect setup restores true before current post-effect event callers use it; revisit if render/layout-time calls become supported.
- Empty dependency array → constant-string dependency: both remain stable across renders and preserve cleanup.

**Decision: scores advisory; run integrity mandatory.** Preview native integration, small scopes and equivalent frontend survivors do not justify a required score or changed-code gate. Build/runner/baseline failures, ambiguous/empty/incomplete reports and missing known-mutant detection fail the optional job. No suppression or blanket error ignoring.

Separate optional backend/frontend CI jobs use one mutation worker and a 20-minute cap, retaining HTML/JSON and source/tool/config provenance. Normal required checks remain independent. Current triggers, hosted timing and commands live in the operations guide; scope expansion needs a new comparable baseline.
