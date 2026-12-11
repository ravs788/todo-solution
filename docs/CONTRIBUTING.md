# Contributing

[Documentation](README.md) · [Repository instructions](../AGENTS.md)

## Working changes

Keep behavior changes focused and preserve unrelated local edits. Use [getting started](GETTING_STARTED.md) for setup. Work on the requested branch and honor the user's commit/push instructions. Use the current C# implementation; migration records describe older states and are not instructions to restore retired code.

Choose the smallest meaningful verification: native feature/HTTP tests for backend behavior, Jest for React behavior, and a focused Playwright API/UI scenario for integration. Run UI tests headless by default; use `--headed` or `--debug` when investigating locally. A path or prose change does not automatically justify repeating every viewport. Test execution preferences and explicit native-runner exceptions must follow the current user instructions.

## Theme consistency

Light and dark modes share typography, spacing, dimensions and responsive layout. Change semantic color tokens in `todo-frontend/src/css/ui.css` for each palette; keep component structure in shared rules. Avoid theme-specific font, casing or size overrides. Theme toggle icons/labels and native control color schemes still reflect the selected mode. The accessibility/layout Playwright cases compare computed typography and geometry across public and workspace screens in both modes.

## Fixtures and ownership

Shared local accounts come from [development-accounts.json](../test-data/development-accounts.json), embedded into the backend build and resolved through [accounts.ts](../tests-e2e/fixtures/accounts.ts). Scenario JSON uses role keys such as `taskOwner`; use `withAccount` to resolve them. Keep invalid/empty input overrides explicit. Never put deployment credentials in this public fixture.

Name created records by purpose/state, for example `pending-approval-applicant-<UUID>` or `Review release labels <suffix>`. Use unique suffixes for isolation and exact owned IDs for cleanup. Prefer independent setup for every case, including retries. Do not mutate or delete unrelated records to make an assertion pass. There is no account-deletion API; temporary accounts last until the ephemeral host stops. Immutable authentication compatibility vectors are historical cryptographic evidence; cosmetic renaming must not change their bytes.

## Before a push

Review all outgoing commits together before pushing. Apply all six review skills when the push includes a non-Markdown change. For Markdown-only pushes, apply `documentation-review` alone. The repository instructions define the review scope and skills. [Required reviews before every push](../AGENTS.md#required-reviews-before-every-push)

Record the review date, reviewed commit range, outcomes, evidence, and limits in the ledger, and include the update in one of the outgoing commits. Log actionable findings even when fixed before the push, preserve stable IDs, and label local closure separately from hosted verification. [Review ledger](REVIEW.md)

Keep setup/configuration/report documentation consistent with scripts and workflows. Report executed tests separately from static inspection and historical evidence. Close any test-owned windows/tabs after local debugging while preserving unrelated user browser sessions. Native scripts/Jest do not require browser windows.

## Sharing diagnostics

Follow [security and data handling](SECURITY.md). Keep generated outputs out of commits, retain only necessary evidence, and inspect logs/reports before sharing them. A green retry or a skipped recovery case must not be presented as verified functionality.
