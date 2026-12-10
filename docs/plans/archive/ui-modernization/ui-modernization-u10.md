# U10 — Final regression and cleanup

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

The modernization is complete on the existing branch. U10 unifies toolbar/keyboard/toast history, guards concurrent history operations and clear/session transitions, and discards metadata-only reload entries. Six CRUD cases now use unique owned data, real response assertions and exact-ID cleanup. Registration/approval no longer skips narrow screens. Removed only unmounted TopBar/ForgotPassword/ResetPassword components, their 15 dedicated tests and five unused legacy stylesheets; the active unavailable-recovery route and its browser checks remain. Supported delete Undo/Redo behavior and its limits are now documented accurately. No package, API/backend source, persistence, email service, Windows runtime, deployment or push scope was added.

## Verification

The available `bash sh-scripts/run_all_tests.sh csharp` script passes: **100 C# tests; 185 Jest passed / 1 existing skip (28 suites)**, `/private/tmp/todo-u10-native-final.log`. Production build passes: **95 kB JS / 37.75 kB CSS gzip**, `/private/tmp/todo-u10-build-final.log`; against the U01 baseline (94.76 / 36.08 kB), JS grows about 0.24 kB and CSS about 1.67 kB. These are comparable Node 24 build sizes, not page-load measurements. Initial source before the last small history guard passed primary API/UI **60 passed / 4 deferred recovery skips**, zero retries, `/private/tmp/todo-u10-acceptance.log`; the final guard is covered by native tests and the final **36-pass** viewport run below. Final headless mobile/tablet/desktop matrix covers the changed CRUD/history/approval flows, all-screen layout/focus/themes, and additional 320px reflow, `/private/tmp/todo-u10-matrix.log`. Final session/unmount callback checks: **3 passed**, `/private/tmp/todo-u10-session-final.log`; list and dialog delete responses cannot redirect or announce success after logout. Initial focused CRUD/shared-history: 7 passed, `/private/tmp/todo-u10-focused.log`. Reports are preserved under `tests-e2e/test-results/ui-modernization/u10/`. The earlier U10 Jest run exposed a missing shared provider in the dedicated list test harness; fixed before the final all-tests run. Build emits inherited Node/Browserslist notices; no dependency freshness, security audit or hosted CI result is inferred.

Checks use the running local C# host and headless Chromium for browser checks. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** Complete — U01–U10 finished and committed separately; no further modernization milestone is queued. Recovery remains deferred.

## Acceptance evidence

| Area | Evidence / result |
| --- | --- |
| Login, registration, role boundaries and recovery deferral | U05/U08 and final primary acceptance; narrow approval also passes in the final viewport matrix. Four recovery cases remain explicitly deferred. |
| Task CRUD, activity, priority, tags, completion and order | Primary API/UI and all six independently owned CRUD cases across mobile/tablet/desktop; persisted page-two drag and real tags/history workflows pass. |
| Pending, failed, empty and stale reads/writes | U05–U08 controlled failure matrices, included again in primary UI; final native regressions cover history pending/clear/session transitions. |
| Shared controls/navigation and history | U04 shell cases, final shortcut Undo after route changes, toolbar Redo, full restored metadata and reload-disabled history. |
| Responsive/accessibility checks | U09 plus final all-screen matrix: both themes, labels/headings/main/focus, targeted text/control contrast, touch targets, reduced motion and 320/375/768/1280 CSS-pixel checks. This is a targeted verification matrix, not full WCAG certification. |
| Notification/settings behavior | U08 controlled supported/denied/unsupported/error/key-rotation tests; no real WebPush provider delivery claimed. |
| Build and native regression | Available all-tests script: 100 C# and 185 Jest passed, one existing Jest skip; production build succeeds. No user service restart or in-memory reset. |

The default remains headless; headed mode is available for explicitly requested local debugging. Test-created Todo records use owned-ID cleanup; the service has no account-deletion API, so approved test applicants remain until this ephemeral host stops.
