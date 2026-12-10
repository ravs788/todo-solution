# U07 — Task forms and writes

[Plan](ui-modernization-plan.md)

Completed December 9, 2026. Shared task fields and readable details/delete confirmation now preserve failed input, prevent repeated writes and ignore stale route/session completions. Tags use native keyboard controls; delete undo retains metadata and redo targets the recreated ID once.

Start Date remains read-only on update, preserving the existing API contract. Historical verification: **192 Jest passed / 1 skip**, ten real headed CRUD/tag/history workflows and ten final desktop/mobile failure/mutation checks. No backend contract change.
