# Mutation testing — completion summary

[Archive](../README.md) · [Current operations](../../mutation-testing-operations.md) · [R62](../../../REVIEW.md#r62)

Completed and archived December 10, 2026. **MT01–MT06 complete for bounded TodoService and completion-guard scopes**; R62 closed. These are separate layer scores, not whole-application mutation coverage.

| Milestone | Completed outcome |
| --- | --- |
| MT01 | Pinned runner compatibility and known-mutant detection verified. |
| MT02 | Backend-local Stryker.NET pilot/configuration and launcher. |
| MT03 | StrykerJS/Jest pilot with isolated compiler/environment and reports. |
| MT04 | Survivor triage and behavioral test improvements. |
| MT05 | Separate optional parallel CI jobs, reports/provenance and hosted verification. |
| MT06 | Advisory scores retained; mandatory run-integrity checks adopted. No required score/changed-code gate. |

Stryker.NET **5.2.0** reuses native tests through mutation-only **MTP preview**; the initial VSTest experiment failed known-mutant detection and is not a valid quality result. Normal tests retain their runner. StrykerJS/Jest runner **10.1.1** reuses Jest with an isolated Babel/environment setup. Local HTML/JSON plus repository artifacts avoid a new external service.

[Compatibility summary](mutation-testing-mt01.md) and [triage decisions](mutation-testing-mt04.md) retain the important evidence: final backend **52/52 killed**, frontend **18/20 killed**, with two visible reviewed equivalents. Runner/baseline/build failures, invalid/empty reports and absent known-mutant kills fail; survivors remain advisory. Reports use disposable isolated runs and never mutate the live app.

[Hosted results and cost](../../mutation-testing-operations.md#hosted-verification) remain in the active operations guide. Scope/tool/selection changes require revalidation; preview-runner reliability and Windows verification remain limits. No whole-repository threshold, survivor suppression, email service or external report upload was added.
