# U08 — Admin and settings

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

Admin now uses responsive pastel surfaces, named feedback, explicit refresh, page clamping and a synchronous approval lock. Existing ACTIVE/PENDING paths, role gating and five-row pagination remain; approval does not reset the chosen page unless it becomes invalid. Settings provides accurate browser permission/subscription language, initialization/busy/error/success states, theme control and backend restart guidance. Push registration fetches the live host public key and uses configured/authenticated endpoints. Changed-key reconnection recreates the browser subscription; failed removals remain failures. No backend source, recovery service or external sender was added.

## Verification

195 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u08-jest-final.log`. Final headless matrix: 9 passed, `/private/tmp/todo-u08-ui-final.log`; both themes and ACTIVE/PENDING contrast ≥4.5:1, later-page approval and denied/unsupported settings. Screenshots under `tests-e2e/test-results/ui-modernization/u08/matrix/`. Live headless registration/approval/workspace: 3 passed, `/private/tmp/todo-u08-real-ui.log`. Initial Jest checks required a real ThemeProvider and a role-scoped Approve locator; corrected before commit. Initial headed admin test used an over-specific label query, was stopped, then corrected to its observed combobox role/name. The user switched remaining execution to headless during this milestone.

Checks use the running local C# host and headless Chromium for the final browser checks, per the latest user instruction. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** U09 — cross-screen responsive and accessibility hardening.
