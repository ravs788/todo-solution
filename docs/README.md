# Documentation

[Project overview](../README.md) · [Review ledger](REVIEW.md)

These guides describe the current C#/React application. Choose a guide by task:

| Goal | Guide |
| --- | --- |
| Install, start or troubleshoot the app | [Getting started](GETTING_STARTED.md) |
| Understand requests, storage and reminders | [Architecture](ARCHITECTURE.md) |
| Find settings, test commands and reports | [Reference](REFERENCE.md) |
| Find equivalent Bash and Windows launchers | [Script entry points](SCRIPTS.md) |
| Change code, fixtures or tests | [Contributing](CONTRIBUTING.md) |
| Understand local identities and diagnostic data | [Security and data handling](SECURITY.md) |
| Plan mutation testing for C# and React | [Mutation testing plan](plans/mutation-testing-plan.md) · [Pilot evidence](plans/mutation-testing-mt01.md) · [Triage](plans/mutation-testing-mt04.md) · [Run and read reports](plans/mutation-testing-operations.md) |
| Plan score trends and historical quality metrics | [Quality dashboard plan](plans/quality-dashboard-plan.md) · [Collect and view metrics](../quality-dashboard/README.md) · [Reporting review item R67](REVIEW.md#r67) |
| Understand the modern UI and its verification | [Modernization plan](plans/ui-modernization-plan.md) · [Final evidence](plans/ui-modernization-u10.md) |

Component entry points: [Backend](../todo-backend/README.md) · [Frontend](../todo-frontend/README.md) · [Playwright](../tests-e2e/README.md).

## Design and migration history

[Undo/redo design](architecture/undo-redo-design.md) explains the command history approach. [Migration status](architecture/csharp-migration-plan.md), [test migration map](architecture/csharp-test-migration.md) and [migration contracts](architecture/csharp-migration-contracts.md) retain implementation decisions and compatibility evidence. Historical Java/SQL Server proposals are not current setup instructions. Email/password recovery remains deferred; the current tree contains the C# backend only.
