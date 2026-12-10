# U07 — Task forms and mutation robustness

[Plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`.

Create/update share task fields and responsive pastel surfaces; details use a readable definition list and delete confirmation identifies the task title or route ID. Saves/deletes have synchronous locks, busy feedback, error recovery and retained input. Failed edit loads never expose a blank editable replacement; read results are ignored after unmount/route change. Completing a save after leaving the form does not redirect the new view. Tag add/remove/suggestions use native keyboard controls and discard stale search results. Delete undo preserves priority/reminder metadata and redo removes the recreated ID without registering twice. Start Date is deliberately read-only on update: the existing C# compatibility suite specifies that update values are ignored. API/server source is unchanged.

## Verification

192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u07-jest-pass.log`. Ten real headed CRUD/completion/tags/history workflows passed, `/private/tmp/todo-u07-real-ui.log`. Final headed desktop/mobile mutation checks: 10 passed, `/private/tmp/todo-u07-final.log`. Initial Jest failures were obsolete global-fallback/async-navigation expectations; corrected tests now assert actual router state and visible failures. The initial browser mutation run used an incorrect URL glob and was stopped; corrected item-route interception is explicit. A candidate start-date backend change failed its compatibility test and was reverted; no backend change is staged. The temporary backend invocation first used the wrong solution extension before the verified `.slnx` path.

Checks use the running local C# host and headed Chromium where a browser is needed. Recovery remains deferred. Generated diagnostics are ignored; no hosted CI, Windows, physical-device or comprehensive screen-reader verification is claimed. Test-owned windows close at run completion.

**Next:** U08 — admin, settings and push/reminder capability feedback.
