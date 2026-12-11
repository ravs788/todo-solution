# CI collection and durable metric history

[Dashboard usage](README.md) · [Plan](../docs/plans/archive/quality-dashboard/quality-dashboard-plan.md) · [Workflow](../.github/workflows/quality-dashboard.yml)

The collector imports coverage, mutation and separate C#, Jest, Playwright API, and Playwright UI execution results from existing default-branch reports in **Merge Regression Suite** and **Optional Mutation Tests**. It does not rerun application tests. `quality_ci.py` uses Python 3.10+ and authenticated GitHub CLI (`gh`), with fixed github.com API requests and no tokens in command arguments/output.

## Trust and history policy

Only completed push/schedule/manual runs from the same repository’s default branch are eligible. The registered workflow ID/path/name, source commit, attempt, source jobs and artifact origin are checked against GitHub metadata. Dynamic run titles are display text, not workflow identity. Artifacts from an earlier attempt cannot fill a rerun. A regression run marked documentation-only by its successful aggregate adds no metric records. Unexecuted layers within a regular run remain explicit skipped records. PR results never enter durable history. The PR workflow preview shows default-branch history read-only; it does not claim those scores describe PR changes. Existing local imports can still hold separately identified PR series.

The review-owned [CI policy](ci-policy.json) hashes the source configuration and tool manifests for each [metric profile](profiles.json). Changes to the measured scope require a new reviewed profile version. Reviewed workflow changes that leave the test selection and reporting intact can use exact source hashes as aliases for the existing policy fingerprint. Source/test commits and descriptive text preserve compatible trends. Distinct policy fingerprints cannot merge into one series.

Frontend coverage and mutation from the Jest environment using jsdom 27.4.0 start at `frontend-coverage-v2` and `frontend-mutation-v2`. The collector preserves v1 for the exact legacy package manifest and verifies v2 against the committed lockfile, environment implementation, Node version file, and profile configuration. Use the v1 profiles when viewing or importing historical reports produced by the older environment.

R82 uses separate `backend-coverage-hand-authored-v1` and `frontend-history-mutation-v1` profiles from Optional Mutation Tests. Their artifacts carry the workflow attempt in their names. The collector verifies the exact producer configuration, checks that the hand-authored report omits the generated OpenAPI file, and reconciles the history report with its two declared source files. The full regression Jest report contributes line, branch, statement and function coverage under `frontend-coverage-v2` when the **Frontend tests** step succeeds. A later build failure does not invalidate a complete Jest result. For hosted verification, inspect both a completed default-branch regression and Optional Mutation Tests run on the updated revision after the collector merges.

The collector validates archive digests where GitHub supplies them and reads only selected bounded JSON/XML members; it never extracts or executes an artifact. Large unrelated logs/binaries are not decompressed. Byte-identical native coverage copies count once; differing copies are rejected. Raw artifacts remain subject to their original expiry. Malformed reports become invalid score gaps, with a nonzero reporting result and diagnostics; missing/expired/skipped layers remain explicit gaps. Original test workflows keep their own results and required aggregate unchanged.

Durable history is compact `history.json` on the fixed **quality-history** branch. No application branch is modified; the data branch starts without application history and contains no raw source reports, compiled outputs or credentials. Every write validates existing history, merges immutable run attempts and updates the ref without force. A concurrent append rejects the stale update; the writer re-reads/re-merges and retries up to five times. Identical replay produces no new commit. Corrupt existing data and access failures never initialize an empty history. Current input/history bounds fail visibly when exceeded; migrate storage explicitly instead of discarding extrema.

There is no global Actions concurrency queue that could replace pending source events. Non-force ref updates serialize the actual durable append. CI write permission is confined to the publisher job on the default branch and workflow_run/manual events. It checks out the reporter’s default-branch code, not artifact/source code; the Python writer independently checks its CI ref/event/repository. PR previews have contents/actions read permissions only.

## Local collection

After `gh auth login`, use an account with repository Actions read access:

```bash
python3 -B sh-scripts/quality_ci.py --repository ravs788/todo-solution
```

The default imports the latest completed run of each supported workflow, merging with durable history. Previously recorded complete attempts are reused after source identity checks, so raw artifact expiry cannot erase or reclassify their scores. Repeat `--run-id` to select particular completed default-branch runs or backfill authentic history. This is not an automatic claim that all older runs were collected; cards show their actual history start and sample count. To preserve source runs on the data branch, an authorized maintainer can add `--persist`. Read-only invocation never creates/updates a ref. Inspect `collection.json` for source IDs, resulting data-branch commit, replay status and integrity issues.

Paired `sync_quality_dashboard.sh` / `.bat` entry points infer the repository from GitHub origin and perform read-only collection by default.

The bundle is written to `artifacts/quality-dashboard/ci/`: `index.html`, compact `history.json`, `collection.json` and `summary.md`. Old local manually imported history is kept separately. Playwright result artifacts retain primary-project counts and final-attempt semantics; their profile policy checks the runner/config plus reviewed full-regression caller/producer workflows. Two reviewed producer hashes differ only by the static script-mapping check and intentionally share one policy identity. Other configuration changes require a reviewed version transition. Runtime versions are retained where the source summary exports them; historical coverage workflows do not export exact runtime patch details, so those are explicitly unavailable rather than inferred.

## GitHub delivery

After this workflow is merged to the default branch, source workflow completion triggers collection/publishing, including failed/partial runs. Manual **Quality Dashboard → Run workflow** can select an eligible source run ID, or leave it empty for the latest supported workflows. A manual run on a feature branch is read-only. A PR changing dashboard code runs focused tooling checks and a read-only preview against real default-branch reports.

Download the **quality-dashboard** artifact from the Quality Dashboard Actions run and open `index.html`. It is a self-contained report, not a permanently hosted website. The same run has a summary explaining the bundle/history commit. Bundle artifacts expire after seven days; metric history remains on the data branch. No GitHub Pages deployment or public third-party upload is configured. The local viewer is a loopback convenience, not production hosting.

## Validation status

QD01–QD05 are implemented and verified for the six coverage/mutation metrics. [Completion evidence](VERIFICATION.md) records actual source runs, durable branch commits, replay/concurrent imports, 41 focused checks, hosted read-only artifact verification and headed UI acceptance. Automatic default-branch workflow_run/manual publishing activates after PR #50 merge; the pre-merge hosted preview has read permissions only. The same writer was verified locally against the real API. Native Windows execution and execution pass-rate/Allure integration remain separate review work.


### Playwright extension

`playwright-api-regression-v1` and `playwright-ui-regression-v1` add two `passRate` series under API/UI layers. The importer reuses each already retained profile independently when backfilling execution records; missing older raw coverage files cannot erase a valid stored score. Playwright report version, C# backend, unsharded primary project, repeat selection, unique test IDs, retries and root statistics are reconciled. Source text and attachments stay in the source artifacts. Counts distinguish explicit skips, expected failures and interrupted/unexecuted cases; incomplete or zero-denominator runs have no numerical trend point.

### Native and Jest execution

`backend-execution-v1` reads one TRX from `csharp-test-results`. `frontend-execution-v1` reads file-keyed `junit.xml` from `frontend-test-results`. Both profiles reconcile totals with case outcomes and calculate pass rate as passed divided by passed plus failed. Skips are reported separately. Duplicate identities or unrecognized retry representations invalidate the report. Missing, cancelled, incomplete, and legacy Jest reports without file keys have no score. Reruns are attributed to their GitHub attempt. Text from test names, failures and attachments stays in the source artifacts.


The verification job selects Node 24 from `.nvmrc` alongside Python for the local-reporter fixture checks. These checks mock report publication and isolate local/CI modes; they do not install or execute application/browser suites. Collector/render operation itself remains Python/gh based.
