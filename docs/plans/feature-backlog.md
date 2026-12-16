# Todo Solution feature backlog

[Plans](README.md) · [GitHub issues](https://github.com/ravs788/todo-solution/issues)

The React and ASP.NET Core application on the default branch supports registration and approval, owner-scoped Todo CRUD, tags and priorities, title and completion filters, reordering, undo/redo, and reminders. SQLite supports an opt-in single-host Production configuration. The backlog below proposes an order for extending that application. [Supported features](../../README.md#data-and-supported-features) · [Production storage](../GETTING_STARTED.md#configure-single-host-production-storage)

## Before shared use

| Work item | Done when | Tracking |
| --- | --- | --- |
| Verify live reminders after restart | A real browser enrolls for Web Push and receives a reminder after restarting the host with the same database and VAPID identity, using the original subscription. | [#66](https://github.com/ravs788/todo-solution/issues/66) |
| Rehearse a single-host deployment | The combined SPA/API runs on one host, the initial admin can approve a user, and that user can create a Todo. A restart preserves data and a test restore recovers it from backup. | [Repository improvement plan](repository-improvement-plan.md) · [Deployment guide](../deployment/README.md) |
| Finish release verification | Verify the patched .NET runtime on the deployment host, resolve remaining frontend advisory work, and fix the failing Settings notification acceptance tests. | [#77](https://github.com/ravs788/todo-solution/issues/77) · [#60](https://github.com/ravs788/todo-solution/issues/60) · [#87](https://github.com/ravs788/todo-solution/issues/87) |

## System design and operations

| When | Work item | Done when or trigger |
| --- | --- | --- |
| Measured locally | Measure task-list performance | The authenticated list met the provisional local target at 1,000 tasks. See the [baseline results](#task-list-performance-baseline). |
| Before shared use | Add operational visibility | An operator can see API latency and error rates, database readiness, and the age and count of eligible overdue reminders. A controlled outage and reminder backlog are visible in the operator's monitoring. |
| With the deployment rehearsal above | Verify backup and recovery | Set targets for acceptable downtime and data loss. Restore a backup on a clean host, verify the expected users, Todos, and tags, and record elapsed time and which writes the backup preserved. |
| If the list baseline misses its target | Add server-side filtering and pagination | The API returns bounded, owner-scoped pages with stable ordering. Combined filters work across pages, and the same workload meets the agreed latency target. |
| If reminder lag or concurrent writes miss their targets | Measure and address the bottleneck | Use a burst of due reminders and concurrent Todo writes to measure provider acceptance lag and database write contention. Tune the worker or queries based on the results. Revisit a client/server database and coordinated workers when shared writes across hosts or stronger recovery guarantees are required. [#70](https://github.com/ravs788/todo-solution/issues/70) |

The release rehearsal uses the existing single-host deployment. The list and reminder measurements guide any change to storage or processing. [Architecture](../ARCHITECTURE.md) · [Production storage](../GETTING_STARTED.md#configure-single-host-production-storage)

## Product features

| Proposed order | Feature | Done when |
| --- | --- | --- |
| 1 | Filter by tag and priority (implemented locally) | A user can combine tag and priority filters with the existing title and completion filters, see matching tasks across pages, and clear all filters together. |
| 2 | Create reusable Todo templates | A user can save a task's reusable fields as a private template, create a new task from it, and edit the draft before saving. Template changes leave previously created tasks intact. |
| 3 | Export and import personal Todos | A user can export their own tasks, tags, priorities, and dates in a documented JSON format and preview valid items and errors before importing. An import creates tasks for the signed-in account. |
| 4 | Schedule recurring Todos | A user can set a daily or weekly schedule and edit or end the series. Completing a repeating task creates the next occurrence once, with the expected dates and optional reminder. |
| 5 | View task activity | A user can see when their tasks were created, edited, and completed across sessions. Entries stay private to the owner. Existing undo/redo remains available. |

Tag and priority filtering is implemented and verified locally on the filter branch. It builds on the existing task data, title filter, and completion filter. [Filter issue #88](https://github.com/ravs788/todo-solution/issues/88)

### Task-list performance baseline

Measured December 16, 2026, on Apple silicon macOS with headed Chrome, the Release build of the ASP.NET Core API, and a temporary file-backed SQLite database. Each synthetic task had one tag, a short title, and a priority. For each account size, the browser called `GET /api/todos` directly over loopback, warming up five times before recording 50 sequential requests. Timings include reading the response body. Response size is the uncompressed JSON body. The run used one client with background reminders disabled.

| Tasks for one account | p50 | p95 | Response bytes |
| --- | ---: | ---: | ---: |
| 100 | 10.3 ms | 12.3 ms | 29,885 |
| 1,000 | 43.8 ms | 47.7 ms | 301,990 |
| 10,000 | 150.8 ms | 181.4 ms | 3,049,990 |

The 1,000-task result met the provisional local target of p95 at or below 150 ms and at most 500 KiB. The tag and priority filters use the existing browser-side list. The 10,000-task result gives us a reason to remeasure if real task lists approach that size. Hosted latency, concurrent load, and browser rendering time remain unmeasured. [Issue #88](https://github.com/ravs788/todo-solution/issues/88)

### Acceptance examples for tag and priority filters

Issue #88 tracks the examples below. The headed check first failed on the missing tag filter and passed after implementation. The regression spec covers the same outcomes. [Issue #88](https://github.com/ravs788/todo-solution/issues/88) · [Playwright regression](https://github.com/ravs788/todo-solution/blob/07fdc06/tests-e2e/ui-tests/todo-filtering.spec.ts) · [Acceptance-driven development workflow](../CONTRIBUTING.md#acceptance-driven-development)

| Given | When | Then |
| --- | --- | --- |
| My list has an incomplete high-priority task tagged Work titled “Prepare notes”, plus tasks that match only some of those criteria | I select Work, High and Not Completed, and enter “notes” in the title filter | I see “Prepare notes” and only tasks that match all selected criteria. |
| I am on page two of my unfiltered list, and enough tasks match the new filters to fill more than one page | I apply the filters, then navigate to the next page of results | The filtered list starts on page one. Its count and page controls reflect the filtered results, and the next page has the remaining matches in the same order without duplicates. |
| The selected filters yield no matches | I choose Clear filters | The empty result state is replaced by my unfiltered list on page one, and all filter controls reset. |
| Two accounts have tasks with the same tag and priority | I sign in as one account and apply those filters | Only tasks belonging to that account appear in the results and count. |

## Later

| Candidate | Done when or revisit trigger |
| --- | --- |
| Installable and offline workspace | Start with an installable app and a read-only offline view. Add offline editing once there is an agreed policy for reconciling queued changes and clearing cached data on sign-out. |
| Personal productivity summaries | A user can see their own completion counts and trends by date and tag. Define the counting rules from the task activity history first. |
| Shared lists | Owners can invite another account and revoke access. Agree on roles and what happens to tasks and reminders when sharing ends before implementation. |
| Self-service password recovery | Revisit once a recovery channel is approved and self-service recovery is needed for release. [#72](https://github.com/ravs788/todo-solution/issues/72) |
| Concurrent reordering and stronger reminder guarantees | Revisit ordering if users lose changes across sessions. Revisit reminder delivery if it must recover after an interrupted send or run with multiple workers. [#71](https://github.com/ravs788/todo-solution/issues/71) · [#70](https://github.com/ravs788/todo-solution/issues/70) |

The [archived advanced features roadmap](archive/early-design/advanced-features.md) captures earlier ideas. [GitHub Issues](https://github.com/ravs788/todo-solution/issues) tracks engineering follow-ups. The [review ledger](../REVIEW.md) retains review and verification history. When a feature is selected, reuse or create its GitHub issue and link it here.
