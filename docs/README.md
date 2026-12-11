# Documentation

[Project overview](../README.md) · [Review ledger](REVIEW.md)

These guides describe the current C#/React application. Choose a guide by task:

| Goal | Guide |
| --- | --- |
| Install, start or troubleshoot the app | [Getting started](GETTING_STARTED.md) |
| Publish the application or browse historical hosting options | [Deployment](deployment/README.md) |
| Understand requests, storage and reminders | [Architecture](ARCHITECTURE.md) |
| Find settings, test commands and reports | [Reference](REFERENCE.md) |
| Find a test run's coverage, execution and mutation artifacts | [Test reports](TEST_REPORTS.md) |
| Find equivalent Bash and Windows launchers | [Script entry points](SCRIPTS.md) |
| Change code, fixtures or tests | [Contributing](CONTRIBUTING.md) |
| Understand local identities and diagnostic data | [Security and data handling](SECURITY.md) |
| Review completed mutation-testing adoption | [Mutation testing plan](plans/archive/mutation-testing/mutation-testing-plan.md) · [Pilot evidence](plans/archive/mutation-testing/mutation-testing-mt01.md) · [Triage](plans/archive/mutation-testing/mutation-testing-mt04.md) · [Run and read reports](plans/mutation-testing-operations.md) |
| View score trends and Playwright results | [Quality dashboard plan](plans/archive/quality-dashboard/quality-dashboard-plan.md) · [Collect and view metrics](../quality-dashboard/README.md) · [Reporting review item R67](REVIEW.md#r67) |
| Understand the modern UI and its verification | [Modernization plan](plans/archive/ui-modernization/ui-modernization-plan.md) · [Final evidence](plans/archive/ui-modernization/ui-modernization-u10.md) |

Component entry points: [Backend](../todo-backend/README.md) · [Frontend](../todo-frontend/README.md) · [Playwright](../tests-e2e/README.md).

## Design and migration history

[Active plans and current guides](plans/README.md) · [Completed plans archive](plans/archive/README.md). Completed UI modernization, mutation adoption and quality dashboard plans are archived with their evidence. Current dashboard and mutation run guides remain operational entry points.

[Undo/redo design](architecture/undo-redo-design.md) explains the command history approach. [Migration status](architecture/csharp-migration-plan.md), [test migration map](architecture/csharp-test-migration.md) and [migration contracts](architecture/csharp-migration-contracts.md) retain implementation decisions and compatibility evidence. Historical Java/SQL Server proposals are not current setup instructions. Email/password recovery remains deferred; the current tree contains the C# backend only.
