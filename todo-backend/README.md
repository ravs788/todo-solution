# Todo backend

[Project overview](../README.md) · [Documentation](../docs/README.md) · [Configuration](../docs/REFERENCE.md)

ASP.NET Core API with EF Core/SQLite storage, authentication, admin approval, Todos/tags/order, WebPush and reminder processing. SQLite defaults to in memory and supports an [opt-in development database file](../docs/GETTING_STARTED.md#keep-local-data-across-restarts). [TodoBackend.slnx](TodoBackend.slnx) contains the API and xUnit integration/unit tests. Use the SDK pin in [global.json](global.json) and keep the full checkout: the API embeds the root shared development-account fixture at build time.

## Structure

| Path | Purpose |
| --- | --- |
| `src/TodoBackend.Api/Features` | HTTP boundaries and feature services |
| `src/TodoBackend.Api/Data` | EF model, data lifetime and optional development seeding |
| `src/TodoBackend.Api/BackgroundServices` | Reminder polling and processing |
| `tests/TodoBackend.Tests` | Native HTTP, feature, persistence, auth and lifecycle tests |

## Run, build and test

Start from the repository root so the launcher selects the backend directory/SDK and defaults to Development:

```bash
bash sh-scripts/run_backend.sh --DevelopmentData:Enabled=true
```

The launcher uses `dotnet watch` for local development. Supported C# edits hot reload on save; unsupported edits or startup/service-registration changes can still require a host restart. Existing `dotnet run` processes must be restarted once through the launcher to enable watching. See [Hot Reload behavior](https://learn.microsoft.com/en-us/aspnet/core/test/hot-reload?view=aspnetcore-10.0).

API: http://localhost:8082. It expects the frontend origin http://localhost:3000. Public fixtures and registration/approval steps are in [getting started](../docs/GETTING_STARTED.md). Stopping the backend discards default in-memory data and generated keys. Development can opt into [file-backed storage](../docs/GETTING_STARTED.md#keep-local-data-across-restarts) and [a stable JWT signing key](../docs/GETTING_STARTED.md#keep-login-sessions-across-restarts).

For native build/test commands, set the working directory to `todo-backend`:

```bash
dotnet build TodoBackend.slnx --configuration Release
dotnet test TodoBackend.slnx --configuration Release
```

For the standard TRX/coverage output, run the [root backend script](../sh-scripts/run_backend_tests.sh) as described in the [test reference](../docs/REFERENCE.md#test-commands-and-reports). Native tests create isolated app hosts and do not require the separately running backend. Email/password recovery remains deferred.

Use `/health/live` for process liveness, `/health/ready` for database-backed readiness, and `/api/db-health` for the legacy health response. OpenAPI is at `/openapi/v1.json` in Development only. For startup/environment issues, use [troubleshooting](../docs/GETTING_STARTED.md#troubleshooting). A direct `dotnet run` does not inherit the Bash launcher's environment default.

## Combined SPA hosting

The API optionally serves a published React bundle from `wwwroot`. [Publish both components](../docs/GETTING_STARTED.md#publish-the-spa-and-api-together) with `bash sh-scripts/publish_spa.sh`; extensionless client routes fall back to `index.html`, while API/health/OpenAPI paths and missing assets retain server responses. Without the bundle, this remains an API-only host. Production uses in-memory storage by default and supports [opt-in storage for one host](../docs/GETTING_STARTED.md#configure-single-host-production-storage). Development seeding stays disabled in Production.

## Initial administrator

Production requires `BootstrapAdmin__Username` and `BootstrapAdmin__Password` from backend secrets/environment; no public default account is created. [Configure the initial administrator](../docs/GETTING_STARTED.md#configure-the-initial-administrator) before starting the process. The configured admin is recreated on every fresh in-memory host. Existing ACTIVE ADMIN accounts are preserved; bootstrap does not overwrite passwords or promote/reactivate existing users. Development public fixtures and the older DevelopmentAdmin settings remain available only in Development.

## SQLite migrations

From `todo-backend/`, use the pinned EF Core tool to capture model changes for Development database files:

```bash
dotnet tool restore
dotnet ef migrations add DescribeModelChange --project src/TodoBackend.Api --output-dir Data/Migrations
dotnet ef migrations has-pending-model-changes --project src/TodoBackend.Api
```

Review the migration and its model snapshot with the model change. A file-backed host applies pending migrations on startup. [Development storage setup](../docs/GETTING_STARTED.md#keep-local-data-across-restarts) · [Production storage setup](../docs/GETTING_STARTED.md#configure-single-host-production-storage)

## Mutation testing

The optional [mutation plan and evidence](../docs/plans/archive/mutation-testing/mutation-testing-mt01.md) describe the bounded TodoService pilot. Install the pinned local tool from `todo-backend` with `dotnet tool restore`, then run from the repository root:

```bash
bash sh-scripts/run_backend_mutation_tests.sh
```

Python 3 validates reports. This pilot uses **Stryker.NET 5.2.0’s preview MTP runner**, one worker, Basic mutations and 21 service/HTTP/reorder/tag cases selected in `stryker-config.json`; coverage optimization is off. The normal xUnit/VSTest project and CI remain unchanged. VSTest produced an invalid all-survived result in compatibility testing; the preview path detects the known ownership mutations. Review the preview limitation before expanding scope. [Survivor triage](../docs/plans/archive/mutation-testing/mutation-testing-mt04.md) records 52 killed executed mutants locally.

Each run writes a new directory under `artifacts/mutation/backend/`. Surviving mutants are advisory; missing/empty/incomplete reports and a missing known-mutant kill fail the launcher. This canary validates the fixed pilot, not a repository-wide score threshold. The script does not start or restart the development backend.

[Optional CI and report instructions](../docs/plans/mutation-testing-operations.md) cover the `mutation-testing` PR label, manual layer selection and weekly full-scope run. Scores remain advisory; run-integrity failures fail the optional job. Each run includes HTML/JSON, `summary.json` provenance and a Markdown summary.
