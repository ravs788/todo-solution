# Deliver Todo templates and address related open issues

[Plans](README.md) · [Feature backlog](https://github.com/ravs788/todo-solution/blob/5827c58/docs/plans/feature-backlog.md) · [GitHub Issues](https://github.com/ravs788/todo-solution/issues)

## Recommended next feature

Build **private reusable Todo templates**, the next product feature after tag and priority filters. Templates reuse the current Todo form and give us a concrete reason to improve Playwright account setup and cleanup across the template, filtering, and reorder scenarios. Fix the Settings acceptance regression in a separate PR first so the feature has a green merge baseline.

As of December 16, 2026, the filters and their local acceptance evidence are on the feature branch. GitHub `main` is at `3fadad9`, and its latest Merge Regression Suite failed. There is no open implementation PR for filtering or templates. [Filter issue #88](https://github.com/ravs788/todo-solution/issues/88) · [Latest merge regression](https://github.com/ravs788/todo-solution/actions/runs/48841612655)

## Delivery order

| Step | Work | Exit criteria |
| --- | --- | --- |
| 1. Restore a trusted baseline | Fix the stale reminder-guidance assertion in the unsupported and denied Settings scenarios. Give this fix its own PR. | Both focused scenarios pass against the C# backend. The Merge Regression Suite passes on `main` after merge. [#87](https://github.com/ravs788/todo-solution/issues/87) |
| 2. Finish filtering | Review and land the existing tag and priority filter branch. Verify the recorded baseline and the focused cases for combined filters, owner isolation, paging, clearing, and the reorder guard. | The filter PR merges with acceptance evidence linked from the issue. [#88](https://github.com/ravs788/todo-solution/issues/88) |
| 3. Fix drag cleanup and try a small shared fixture | Use the filtering spec’s bounded cleanup behavior as the starting point for the native drag spec. Verify that a deliberately failed deletion is reported and later known IDs are still attempted using the creating account. When adding the template isolation case, extract just the repeated account registration, approval, and sign-in setup if both existing specs can share it while keeping their assertions and fixture data explicit. | The drag test retains its save, reload, and page checks. The cleanup failure case demonstrates continuation. Close #75 only if the shared fixture preserves per-test ownership, explicit overrides, and retry-safe cleanup in its callers. [#90](https://github.com/ravs788/todo-solution/issues/90) · [#75](https://github.com/ravs788/todo-solution/issues/75) |
| 4. Deliver private Todo templates | Create a feature issue with the acceptance examples below before implementation. Ship the additive persistence and owner-scoped API, then the template UI and its focused browser coverage. | Users can save, list, edit, and remove their own templates, and start an editable Todo draft from one. The template acceptance checks and the affected Todo regressions pass. |

If native drag times out again, capture a trace and determine whether the reorder request was sent before changing the gesture or its wait. Preserve persisted-order and page-retention assertions in any fix. [#89](https://github.com/ravs788/todo-solution/issues/89)

Exercise the existing account authorization boundary on the template endpoints. If the new routes expose duplicated policy or inconsistent enforcement, evaluate a focused extraction and verify anonymous, pending, regular, and cross-owner access. [#74](https://github.com/ravs788/todo-solution/issues/74)

## Template scope for the first release

- Save a named private template from an existing Todo. Copy its title, activity type, priority, and tag names. Start dates, completion dates and state, reminders, and list position are specific to each new Todo.
- Apply a template to the existing Create Todo form. Keep the normal defaults for date and completion and let the owner change the draft before saving through the existing Todo create endpoint.
- Store templates under the authenticated owner. Scope lookups and writes to that owner and return the existing missing-resource response for a foreign template ID. Use an additive SQLite migration and verify that it preserves data in existing app-owned databases.
- Let the owner edit or remove a template independently of the source Todo and any Todos already created from it. Apply the existing Todo validation rules to the reusable fields.

Implementation starting points are the [Create Todo form](../../todo-frontend/src/components/TodoForm.js), [Todo API](../../todo-backend/src/TodoBackend.Api/Features/Todos/TodoController.cs), and [SQLite migration path](../../todo-backend/src/TodoBackend.Api/Data/TodoDatabaseSchema.cs). The fixture comparison starts with the [filtering spec](https://github.com/ravs788/todo-solution/blob/07fdc06/tests-e2e/ui-tests/todo-filtering.spec.ts) and the [native drag spec](../../tests-e2e/ui-tests/todo-drag-drop.spec.ts).

## Acceptance examples

| Given | When | Then |
| --- | --- | --- |
| I own a completed Todo with tags, High priority, dates, and a reminder | I save it as a named template and apply it | The draft has the original title, activity type, tags, and priority. The draft uses the normal date defaults, starts incomplete, and has no reminder. |
| I have opened a draft from a template | I change its title and save | One Todo is created with the new title. The source Todo and template retain their original values. |
| I have created a Todo from a template | I edit the template, then delete it | The created Todo keeps its fields. The deleted template disappears from the picker. |
| Two approved accounts have templates, and one knows the other template’s ID | The first account lists templates or attempts to read, update, or delete the other account’s template | Lists contain only the signed-in owner’s templates. Requests for another owner’s ID return the missing-resource result and leave that template intact. |
| A request has an invalid title or priority, or comes from an anonymous or pending account | It attempts to create a template | Existing validation and authorization conventions apply, and no template is created. |
| An existing file-backed installation has Todos, tags, and users | The application starts with the new schema, creates a template, and restarts | Existing data is readable, and the owner can still use the template after restart. |

Write the smallest failing acceptance check before each new behavior. Use focused API checks for validation and access, a file-backed lifecycle check for schema upgrade and restart, and headed Playwright CLI for the draft flow and affected regressions. Capture focused results in each issue and PR. Use the repository review process before pushing and record hosted results before closing issues that require them. [Acceptance workflow](https://github.com/ravs788/todo-solution/blob/5827c58/docs/CONTRIBUTING.md#acceptance-driven-development) · [Focused Playwright checks](../../tests-e2e/README.md#focused-checks)

## Work that can run alongside the feature

| Work | When to take it on |
| --- | --- |
| Verify Markdown-only CI | Use a standalone Markdown-only PR based on the default branch. Confirm the required check passes, application jobs skip, and the run stays out of quality history. [#65](https://github.com/ravs788/todo-solution/issues/65) |
| Finish the managed smoke comparison | Open the HTML reports for the two same-revision runs whose JSON and JUnit results already match. Keep any decision to switch CI jobs in its own change. [#68](https://github.com/ravs788/todo-solution/issues/68) · [Managed trial](https://github.com/ravs788/todo-solution/actions/runs/48803579567) · [PR Smoke Suite](https://github.com/ravs788/todo-solution/actions/runs/48803579406) |
| Clear deployment prerequisites | Carry the runtime update, frontend advisory work, and live Web Push restart check on the release track. Their acceptance depends on deployment or provider evidence. [#77](https://github.com/ravs788/todo-solution/issues/77) · [#60](https://github.com/ravs788/todo-solution/issues/60) · [#66](https://github.com/ravs788/todo-solution/issues/66) |

Import/export is the next fit for owner-scoped validation and test fixtures. Recurring Todos are a better point to verify that completing one occurrence creates exactly one successor. Revisit the reminder-delivery and provider-retry findings if the recurring feature introduces stronger delivery requirements or evidence of throttling. Task activity can follow once its event and privacy rules are agreed. [Feature backlog](https://github.com/ravs788/todo-solution/blob/5827c58/docs/plans/feature-backlog.md#product-features) · [#70](https://github.com/ravs788/todo-solution/issues/70) · [#73](https://github.com/ravs788/todo-solution/issues/73)
