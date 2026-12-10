# U06 — Task list and read feedback

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

The task list uses pastel surfaces, visible filter labels, status/priority/tag chips and wrapping actions. Below 1000px, rows stack with visible field labels while preserving table/row/cell semantics. Pagination stays in document flow. The existing 40-character title excerpt/details link and endpoint contracts remain. Move up/down provides a keyboard alternative to drag ordering; ordering is unavailable under filters so hidden records are not moved unexpectedly. Failed order saves restore the previous order and explain the result. Loading, error/retry, empty workspace and no-match states are distinct; request versions prevent old refreshes from replacing newer results.

## Verification

192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u06-jest.log`. Final headed state/viewport matrix: 12 passed, `/private/tmp/todo-u06-matrix-pass.log`, both themes in the long-content/layout case. Preserved screenshots: `tests-e2e/test-results/ui-modernization/u06/matrix/`. Real persisted drag/page-two and history checks passed in `/private/tmp/todo-u06-regression.log`; its initial CRUD failures were obsolete Bootstrap locators/immediate row counts, corrected before commit. Final CRUD: 6 passed, `/private/tmp/todo-u06-crud-final.log`.

Checks use the running local C# host and headed Chromium where a browser is needed. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** U07 — task forms and mutation robustness.
