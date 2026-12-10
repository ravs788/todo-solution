# MT01–MT03 — Compatibility and pilots

[Plan](mutation-testing-plan.md) · [Current operations](../../mutation-testing-operations.md) · [Final triage](mutation-testing-mt04.md)

Verified December 10, 2026. Historical pins: Stryker.NET **5.2.0**, SDK **10.0.404**, xUnit **3.2.2**; StrykerJS/Jest runner **10.1.1**, Node **24.23.0**, Jest **30.5.2**. Normal test runners remained unchanged.

| Initial bounded pilot | Observed result |
| --- | --- |
| TodoService Basic mutations, one selected test | **16 killed / 36 survived**, about 25 seconds; expanded and improved in MT04. |
| Completion guard, three hook tests | **18 killed / 2 survived**, about four seconds; equivalents reviewed in MT04. |
| Normal regression after integration | **136 native passed; 188 Jest passed / 1 skip**; frontend build passed. |

Native VSTest coverage failed; disabling capture gave zero kills, including known-detectable mutants, so that run was rejected. Mutation-only MTP preview detected them. Frontend compiler isolation separated Stryker's Babel parser from Jest presets; its environment preserves existing browser Web APIs and coverage hooks.

Real zero-file/all-survived experiments and focused validator checks demonstrated rejection of empty/invalid runs even when the underlying tool exited successfully. Fresh isolated reports retain counts and provenance; temporary logs/generated paths are omitted here because they are not durable evidence. Full checkpoint details remain in Git.

Scores apply only to these scopes. Zero NoCoverage under disabled native coverage is not complete line coverage. Public frontend audit recorded zero findings after dependency corrections; this does not close R57 or certify every tool dependency/signature. Revalidate pins before upgrades; use current operations for commands.
