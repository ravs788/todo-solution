# U09 — Responsive and accessibility hardening

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

Public forms now have one h1 and a useful page title. Workspace routes focus the named main and set a title; unavailable or role-inaccessible routes provide a clear return path. Toasts use pastel tokens, polite status for ordinary notices, assertive errors, reachable dismissal and guarded asynchronous actions that retain failures. Reduced-motion and forced-color styles are explicit. Date controls follow the native light/dark palette, tag placeholder remains readable and new-task dates default to local wall time. UI layout checks now include 320 CSS px as well as configured phone/tablet/desktop widths.

## Verification

196 Jest passed / 1 existing skip (31 suites), `/private/tmp/todo-u09-jest-final.log`. Final headless matrix: 12 passed, `/private/tmp/todo-u09-verified.log`; the earlier 12-case run passed in `/private/tmp/todo-u09-final-matrix.log`. Visual review of narrow dark create forms drove palette/placeholder/local-date refinements; new matrix uses Asia/Kolkata explicitly. Initial native failures were outdated alert/inline-color assertions, replaced with polite-status/content assertions. Generated screenshots remain ignored. R44 is queued for U10; R39 is still open.

Checks use the running local C# host and headless Chromium for browser checks. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** U10 — history/test corrections, final regression and cleanup.
