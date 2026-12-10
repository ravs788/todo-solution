# U05 — Authentication forms and feedback

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

Registration and unavailable-recovery routes now use the pastel auth surfaces. Login/Register block repeated submissions, expose busy state and preserve input on failure. Registration uses username/new-password autocomplete and associated error feedback. Existing successful registration still returns to login, now with the administrator-approval explanation. Successful login clears the notice. C# returns generic login rejection for pending accounts; no account-status inference or recovery endpoint was added.

## Verification

192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u05-jest.log`. Primary headed authentication/registration suite: 13 passed, `/private/tmp/todo-u05-ui.log`. Final headed desktop/mobile check: 7 passed / 1 existing narrow-registration skip, `/private/tmp/todo-u05-final-ui.log`; controlled failure/validation cases pass on mobile and desktop.

Checks use the running local C# host and headed Chromium where a browser is needed. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** U06 — task list, readable responsive organization and loading/error states.
