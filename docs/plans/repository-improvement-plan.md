# Repository improvement plan

[Plans](README.md) · [GitHub Issues](https://github.com/ravs788/todo-solution/issues) · [Review history](../REVIEW.md)

## Proposed implementation order for R111–R125

The target is a single-instance deployment with durable data and a reproducible test setup. Local demos and automated tests can continue to use disposable databases. The existing last-save-wins policy for submitted Todo fields remains in effect. These decisions apply to R111–R125. [Dependency advisories](../REVIEW.md#r57) and [hosted reporting verification](../REVIEW.md#r67) remain on their own tracks.

| Order | Status | Decision | Completion criteria |
| --- | --- | --- | --- |
| 1 | **Partially complete.** Managed local API and desktop UI runs verified. Hosted smoke outcomes, JSON, and JUnit match. The HTML report check remains. [Hosted comparison evidence](../REVIEW.md#r114) | **Make Playwright self-starting locally.** Use Playwright-managed services for [R114](../REVIEW.md#r114). Keep CI's existing lifecycle until the trial passes. | One command from an idle checkout starts the required services, waits for seeded login, and cleans up on success and failure. Verify API-only execution and external URL overrides. Then trial the same managed path in CI and compare setup diagnostics and report artifacts. |
| 2 | **Implemented locally.** R113 committed in `da0b8b2`. GitHub description and topics verified. The ISC license is present locally, and GitHub detection is pending. | **Make the repository easier to pick up.** Shorten the README [R113](../REVIEW.md#r113) and add GitHub description, topics, and a root license [R115](../REVIEW.md#r115). | Confirm GitHub detects the root license after publication. |
| 3 | **Partially complete.** Development and single-host Production storage, memory isolation, migration, restore, and JWT and VAPID continuity are verified locally. Live push delivery verification remains pending. | **Make restarts safe for real data.** Treat [R111](../REVIEW.md#r111) as a release gate for deployments that store user data. Start with opt-in file-backed SQLite for a single host and preserve the isolated in-memory test mode. Deliver storage/schema upgrades and signing-key continuity as focused changes. | Prove data and schema upgrades across process restarts, back up and restore a test database, and verify an unexpired JWT and an existing push subscription after restart. Document key provisioning and rotation. Revisit PostgreSQL or SQL Server when deployment needs multiple replicas or a managed database. |
| 4 | **Complete locally.** Push recovery and Todo list reconciliation verified. | **Handle user-visible recovery and stale UI state.** Improve the signed-in re-subscribe flow [R123](../REVIEW.md#r123). Reproduce overlapping Todo reads and mutations [R122](../REVIEW.md#r122) and fix any confirmed rollback or stale-response problem in the current state model. | Verify expired or changed subscriptions, expired sign-in, and account switches. For Todo state, cover a failed reorder completing after a newer successful mutation and a delayed read after an update. Keep account ownership checks and existing command behavior. |
| 5 | **Pilot complete locally.** Todo lookup and creation contracts verified. | **Pilot HTTP contract checks.** Start [R125](../REVIEW.md#r125) with Todo success, validation, and ownership-related responses. Keep the current controllers. | OpenAPI describes the pilot responses, and focused Playwright API cases verify status, media type, and body shape alongside the existing behavior assertions. Preserve existing client behavior when changing error payloads. |

If a real-data deployment is imminent, bring step 3 forward and complete it before rollout. Keep one clear purpose per commit, with the relevant tests and documentation alongside the change.

## Accepted trade-offs and revisit triggers

| Finding | Decision and revisit trigger |
| --- | --- |
| [R112](../REVIEW.md#r112) · Launcher duplication | Keep Bash and batch wrappers and their parity check. Extract a shared implementation when a workflow needs another substantial change on both platforms or a parity regression recurs. |
| [R116](../REVIEW.md#r116) · Reminder delivery | **Documented for single-host Production.** Browser reminders are best effort and can repeat after an interrupted send. Revisit durable claims and an outbox before adding a second active worker or promising recovery after interruption. [Production setup](../GETTING_STARTED.md#configure-single-host-production-storage) |
| [R117](../REVIEW.md#r117) · Full-list ordering | Keep transactional full-list reordering for current list sizes. Step 4 verified overlapping changes within one workspace. Revisit an order version if users lose order changes across sessions, and fractional indexing if measured reorder cost warrants it. |
| [R118](../REVIEW.md#r118) · Password recovery | Keep C11 disabled. Revisit when a recovery channel is approved and self-service recovery is a release requirement. |
| [R119](../REVIEW.md#r119) · Push retry policy | Keep the existing attempt budget, backoff, and terminal expiry handling. Revisit if provider throttling or repeated transient failures show a concrete need for jitter or a provider-level policy. |
| [R120](../REVIEW.md#r120) · Authorization policies | Keep the existing role, active-account, and resource ownership checks. Extract a named policy when a new endpoint duplicates the same rule or exposes inconsistent enforcement. |
| [R121](../REVIEW.md#r121) · Fixture builders | Keep explicit fixtures. Add a targeted builder when repeated setup begins to drift or obscures the assertion. |
| [R124](../REVIEW.md#r124) · Playwright parallelism | Keep the serial CI baseline through the lifecycle change. Revisit parallel workers after measuring CI duration and proving account isolation and retry-safe cleanup in a pilot. |
