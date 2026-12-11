# Undo/redo behavior

[Architecture](../ARCHITECTURE.md) · [Frontend](../../todo-frontend/README.md) · [Modernization plan](../plans/archive/ui-modernization/ui-modernization-plan.md)

This describes the active implementation after UI modernization. Earlier broader proposals are retained in Git history; they are not claims about currently exposed actions.

## Supported behavior

Deleting a Todo through the list or the details confirmation registers a reversible command. Undo recreates the owned Todo through the API, preserving supported activity/completion/date/tag/priority/reminder fields. The backend assigns a new ID and appends the recreated task to its order. The command sends a UUID in the `Idempotency-Key` header and retains it when retrying after a lost response. Within the running host, the server records the restoration under the current account in the same transaction as the task. A retry returns the existing task. If it was already deleted, the server returns HTTP 410. A successful Redo deletes the recreated task and clears the command's key so a later Undo starts a new restore.

The command factory also contains create/update/toggle implementations, but the current create and edit forms save directly through HTTP. They do not expose create/edit Undo. Administration is outside task history.

## Shared state and controls

[UndoRedoProvider](../../todo-frontend/src/context/UndoRedoContext.js) owns one [HistoryManager](../../todo-frontend/src/hooks/useHistory.js) per authenticated workspace. The toolbar, both delete notifications, and [keyboard shortcuts](../../todo-frontend/src/hooks/useKeyboardShortcuts.js) use that shared context across client-side route changes.

- Ctrl/Cmd+Z performs Undo outside editable fields; Ctrl/Cmd+Shift+Z or Ctrl+Y performs Redo.
- Native input, textarea, select and content-editable text retain their own editing shortcuts.
- The toolbar retains its existing two-consecutive-action limit. Keyboard actions operate on available history.
- The manager caps the stack at 50 commands and allows one pending Undo/Redo operation. The toolbar is disabled while history is updating.
- A delete notification can undo its own command only while that command is next on the Undo stack. An older or already-used notification cannot undo a different task.
- Successful history actions refresh the current list. A completed operation cannot repopulate stacks cleared during logout. A delete completing after an account change does not register history or update the new session's list/toasts.

## Lifetime and failure boundaries

History survives React route changes while the provider stays mounted. A full page reload, logout, or cross-tab account switch discards executable history. On mount the provider discards stored metadata because it cannot recreate executable commands.

A failed Undo/Redo returns the command to its original stack if that history generation is still current. Signing in again starts a fresh workspace history. A backend restart can preserve the current sign-in and restore receipts when file-backed storage and a stable JWT signing key are configured. API ownership and authorization remain server responsibilities.

The [toast container](../../todo-frontend/src/components/ToastContainer.js) awaits actions, suppresses repeated clicks and retains an error when an action rejects. Ordinary notices use polite status announcements; errors use alerts. Restore receipts share the lifetime of the configured database. Ordinary creates without an idempotency key still create a new task for each successful request.

## Verification

Unit checks cover successful/failing history, shared context, pending-operation exclusion, clearing during completion, reload behavior and session-change guards. Browser checks exercise actual C# deletion, shortcut Undo after route changes, toolbar Redo, restored metadata and reload-disabled history. See the modernization plan's milestone evidence for run results and limits.
