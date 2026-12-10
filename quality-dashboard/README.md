# Quality metrics dashboard

[Plan and milestones](../docs/plans/quality-dashboard-plan.md) · [R67](../docs/REVIEW.md#r67)

QD01 provides a Python 3.10+ stdlib collector, explicit versioned scope profiles and local history operations. No backend/frontend dependency changes or running services are needed. The renderer and CI publisher are separate milestones. History is local JSON until QD03 adds durable storage; keep a copy rather than relying on ignored artifacts for permanent retention.

## Collect existing reports

Create a context JSON file from the source workflow’s verified metadata. `commit` is the **tested checkout commit**, which may be a PR merge commit; `ref` identifies that PR separately from main. The following is an illustrative shape; replace its run/commit/time with the actual source, and select the profile matching that report’s scope, tool and suite:

```json
{
  "repository": "ravs788/todo-solution",
  "ref": "refs/heads/main",
  "environment": "ubuntu-24.04",
  "run": {
    "id": "12345",
    "workflow": "merge-tests.yml",
    "attempt": 1,
    "startedAt": "2026-12-10T12:00:00Z",
    "commit": "0000000000000000000000000000000000000000",
    "conclusion": "success"
  }
}
```

From the repository root, with your actual report and context paths:

```bash
python3 -B sh-scripts/quality_metrics.py collect --profile backend-coverage-v1 --context context.json --report path/to/coverage.cobertura.xml --output artifacts/quality-dashboard/backend-coverage.json
python3 -B sh-scripts/quality_metrics.py collect --profile frontend-coverage-v1 --context context.json --report path/to/coverage-summary.json --output artifacts/quality-dashboard/frontend-coverage.json
python3 -B sh-scripts/quality_metrics.py collect --profile backend-mutation-v1 --context context.json --report path/to/mutation-report.json --mutation-summary path/to/summary.json --output artifacts/quality-dashboard/backend-mutation.json
python3 -B sh-scripts/quality_metrics.py collect --profile frontend-mutation-v1 --context context.json --report path/to/mutation-report.json --mutation-summary path/to/summary.json --output artifacts/quality-dashboard/frontend-mutation.json
```

Use separate context files when reports come from different runs or environments. Mutation imports reconcile source summary digest, counts, clean tree, layer, tool, tested commit and workflow run ID; the report must include a known killed mutant. For coverage, context and tool/profile selection are caller-supplied claims: verify them against the originating workflow before importing. This local importer does not authenticate GitHub data or establish artifact trust for a privileged publisher. Exact runtime details remain in the originating workflow/mutation summary; QD03 will export those with CI identity.

Pass **one exact report file**. Do not add percentages or blindly combine overlapping Cobertura outputs. The verified native artifact contains two byte-identical copies; select one verified copy. Different/overlapping reports need an explicit aggregation decision. Counts drive percentages; rounded source percentages are not authoritative. Zero denominators become unavailable, while malformed counts, DTD/entity XML, unsupported schemas, oversized files and incomplete mutation reports fail with a nonzero exit status.

To record a gap, omit report paths and use `--status unavailable --reason "Source report missing"`. Other supported gap statuses are `failed`, `cancelled`, `skipped` and `invalid`. This preserves a source run in the five-run window without inventing a score. The context’s workflow conclusion and the metric’s validity are separate: a valid layer can be retained when a different layer fails.

## Merge and inspect history

```bash
python3 -B sh-scripts/quality_metrics.py merge artifacts/quality-dashboard/backend-coverage.json artifacts/quality-dashboard/frontend-coverage.json artifacts/quality-dashboard/backend-mutation.json artifacts/quality-dashboard/frontend-mutation.json --output artifacts/quality-dashboard/history.json
python3 -B sh-scripts/quality_metrics.py summary artifacts/quality-dashboard/history.json
```

For later runs include your existing history as another input to `merge`. Inputs are read before atomic output replacement; one local writer at a time is supported. This is not the serialized concurrent CI publisher promised by QD03. JSON uses `schemaVersion: 1`; unknown versions fail rather than silently resetting history. Records contain series/run identity, counts, score or null, reason and report digest; mutation records retain source fingerprints and individual mutant statuses. No source code is copied into history.

Replaying identical exports is idempotent. Conflicting records for the same series/run/attempt are rejected. Completed rerun attempts stay in history, with only the highest attempt authoritative in summary statistics. An unavailable latest attempt never falls back to an earlier score for that run. Last-five results include gaps; extrema consider all authoritative valid records, including older runs outside the window. The latest eligible score and delta are explicitly distinct from the latest attempt’s status.

Series include repository, branch/PR, environment, layer, metric, profile, suite and tool/version. Per-run commit/source fingerprints do not split trends. Create a new immutable profile/version in [profiles.json](profiles.json) when scope/test-selection/mutator/coverage inclusion semantics or tool versions change. Do not import the early one-case native pilot under the 21-case profile. JSON schema validation is implemented by the stdlib collector, with no additional schema package.

## Verify tooling

The user-authorized focused parser/history checks run with:

```bash
python3 -B -m unittest discover -s sh-scripts/tests -p 'test_quality_metrics.py'
```

Synthetic regression fixtures exercise historical calculations; real imports are kept separately under ignored artifacts. They must never be published as authentic historical runs. Headed UI checks belong to the renderer milestone.
