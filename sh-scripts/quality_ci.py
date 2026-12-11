#!/usr/bin/env python3
"""Collect trusted completed CI reports, preserve compact Git history and render a bundle."""
import argparse
import base64
import copy
from datetime import datetime
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tempfile
import time
from urllib.parse import quote
import zipfile
import xml.etree.ElementTree as ET

import quality_dashboard as dashboard
import quality_metrics as metrics

HISTORY_BRANCH = 'quality-history'
WORKFLOWS = {'merge-tests.yml': 'Merge Regression Suite', 'mutation-tests.yml': 'Optional Mutation Tests'}
EMPTY = {'schemaVersion': 1, 'records': []}
LIMIT = 32 * 1024 * 1024
FRONTEND_MANIFEST = 'todo-frontend/package.json'
FRONTEND_DOM_FILES = [FRONTEND_MANIFEST, 'todo-frontend/package-lock.json',
                      'todo-frontend/src/test/BrowserEnvironment.cjs', '.nvmrc']
REGRESSION_WORKFLOWS = ['.github/workflows/merge-tests.yml', '.github/workflows/reusable-test-template.yml']
POLICY_FILES = {
    'playwright-api-regression-v1': ['tests-e2e/playwright.config.ts', 'tests-e2e/package.json', 'tests-e2e/backend-config.ts', '.github/workflows/merge-tests.yml', '.github/workflows/reusable-test-template.yml'],
    'playwright-ui-regression-v1': ['tests-e2e/playwright.config.ts', 'tests-e2e/package.json', 'tests-e2e/backend-config.ts', '.github/workflows/merge-tests.yml', '.github/workflows/reusable-test-template.yml'],
    'backend-coverage-v1': ['todo-backend/coverage.runsettings', 'todo-backend/Directory.Packages.props'],
    'backend-coverage-hand-authored-v1': ['.github/workflows/mutation-tests.yml', 'todo-backend/global.json',
                                         'todo-backend/coverage.hand-authored.runsettings',
                                         'todo-backend/Directory.Packages.props',
                                         'todo-backend/tests/TodoBackend.Tests/TodoBackend.Tests.csproj'],
    'frontend-coverage-v1': ['todo-frontend/jest.config.js', FRONTEND_MANIFEST],
    'frontend-coverage-v2': [*REGRESSION_WORKFLOWS, 'sh-scripts/run_frontend_tests.sh', 'sh-scripts/with_node.sh',
                             'todo-frontend/jest.config.js', *FRONTEND_DOM_FILES],
    'backend-mutation-v1': ['todo-backend/tests/TodoBackend.Tests/stryker-config.json', 'todo-backend/.config/dotnet-tools.json'],
    'frontend-mutation-v1': ['todo-frontend/stryker.config.mjs', 'todo-frontend/jest.mutation.config.cjs', FRONTEND_MANIFEST],
    'frontend-mutation-v2': ['todo-frontend/stryker.config.mjs', 'todo-frontend/jest.mutation.config.cjs',
                             'todo-frontend/src/test/MutationEnvironment.cjs', *FRONTEND_DOM_FILES],
    'frontend-history-mutation-v1': ['.github/workflows/mutation-tests.yml', 'sh-scripts/with_node.sh',
                                     'sh-scripts/check_mutation_report.py', 'todo-frontend/stryker.history.config.mjs',
                                     'todo-frontend/stryker.config.mjs', 'todo-frontend/jest.history-mutation.config.cjs',
                                     'todo-frontend/jest.mutation.config.cjs', 'todo-frontend/jest.config.js',
                                     'todo-frontend/src/test/MutationEnvironment.cjs', *FRONTEND_DOM_FILES],
    'backend-execution-v1': [*REGRESSION_WORKFLOWS, 'sh-scripts/run_csharp_tests.sh',
                             'todo-backend/global.json', 'todo-backend/Directory.Packages.props',
                             'todo-backend/tests/TodoBackend.Tests/TodoBackend.Tests.csproj'],
    'frontend-execution-v1': [*REGRESSION_WORKFLOWS, 'sh-scripts/run_frontend_tests.sh',
                              'sh-scripts/with_node.sh', 'todo-frontend/jest.config.js', *FRONTEND_DOM_FILES],
}


class APIError(RuntimeError):
    def __init__(self, status, path):
        self.status = status
        super().__init__(f'GitHub API request failed (HTTP {status}): {path}')


class GitHub:
    """gh handles authentication/redirects; tokens never enter arguments or printed output."""
    def __init__(self, repository):
        metrics.require(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+', repository) is not None
                        and repository.split('/')[1] not in {'.', '..'}, 'Invalid GitHub repository')
        self.repository = repository
        self.prefix = '/repos/' + repository

    def request(self, path, method='GET', body=None, raw=False):
        metrics.require(path == '' or path.startswith('/') and not path.startswith('//'), 'Invalid API path')
        command = ['gh', 'api', '--hostname', 'github.com', '--method', method, self.prefix + path]
        payload = None
        if body is not None:
            command.extend(['--input', '-'])
            payload = json.dumps(body, allow_nan=False).encode()
        # Write bounded response data to disk instead of accumulating arbitrary API output in memory.
        with tempfile.TemporaryFile() as output:
            result = subprocess.run(command, input=payload, stdout=output, stderr=subprocess.PIPE, timeout=120)
            if result.returncode:
                match = re.search(rb'HTTP (\d{3})', result.stderr)
                raise APIError(int(match[1]) if match else None, path.split('?')[0])
            metrics.require(output.tell() <= LIMIT, 'GitHub response exceeds size limit')
            output.seek(0)
            data = output.read()
        return data if raw else json.loads(data)

    def pages(self, path, field):
        result = []
        for page in range(1, 101):
            separator = '&' if '?' in path else '?'
            rows = self.request(f'{path}{separator}per_page=100&page={page}')[field]
            result.extend(rows)
            if len(rows) < 100:
                return result
        raise ValueError('GitHub pagination exceeds bounded collection limit')

    def source(self, commit, name):
        item = self.request('/contents/' + quote(name, safe='/') + '?ref=' + quote(commit, safe=''))
        metrics.require(item['type'] == 'file' and item['encoding'] == 'base64' and item['size'] <= metrics.MAX_BYTES, 'Invalid source configuration object')
        return base64.b64decode(item['content'], validate=False)


def verify_run(api, run_id, repository, *, require_completed=True):
    metrics.require(re.fullmatch(r'[1-9][0-9]{0,29}', str(run_id)) is not None, 'Invalid run ID')
    run = api.request(f'/actions/runs/{run_id}')
    workflow = PurePosixPath(run['path']).name
    metrics.require(workflow in WORKFLOWS and run['path'] == '.github/workflows/' + workflow, 'Unsupported source workflow')
    registered = api.request('/actions/workflows/' + str(run['workflow_id']))
    metrics.require(registered['path'] == run['path'] and registered['name'] == WORKFLOWS[workflow], 'Registered workflow identity mismatch')
    metrics.require(run['repository']['id'] == repository['id'] and run['head_repository']['id'] == repository['id'], 'Cross-repository source is not eligible')
    metrics.require(run['head_branch'] == repository['default_branch'] and run['event'] in {'push', 'schedule', 'workflow_dispatch'}, 'Only default-branch push/schedule/manual sources are collected')
    if require_completed:
        metrics.require(run['status'] == 'completed' and run['conclusion'] in metrics.CONCLUSIONS, 'Source run is incomplete or has an unsupported conclusion')
    metrics.require(re.fullmatch('[0-9a-f]{40}', run['head_sha']) is not None, 'Invalid source commit')
    return run, workflow


def read_zip(data):
    archive = zipfile.ZipFile(io.BytesIO(data))
    names = set()
    metrics.require(len(archive.infolist()) <= 4096, 'Too many artifact members')
    for item in archive.infolist():
        name = PurePosixPath(item.filename)
        metrics.require(not name.is_absolute() and '..' not in name.parts and '\\' not in item.filename, 'Unsafe artifact member path')
        metrics.require(item.filename not in names, 'Duplicate archive member')
        names.add(item.filename)
    return archive


def member(archive, basename):
    matches = [item for item in archive.infolist() if not item.is_dir() and PurePosixPath(item.filename).name == basename]
    metrics.require(bool(matches), f'Missing {basename} in artifact')
    metrics.require(sum(item.file_size for item in matches) <= metrics.MAX_BYTES, 'Selected report expands beyond size limit')
    copies = [archive.read(item) for item in matches]
    metrics.require(all(value == copies[0] for value in copies), f'Ambiguous nonidentical copies of {basename}')
    return copies[0]


def trx_member(archive):
    reports = [item for item in archive.infolist() if not item.is_dir() and PurePosixPath(item.filename).suffix == '.trx']
    metrics.require(len(reports) == 1, 'Expected exactly one TRX report')
    metrics.require(reports[0].file_size <= metrics.MAX_BYTES, 'TRX report exceeds size limit')
    return archive.read(reports[0])


def policy(api, commit, profile_id):
    expected = metrics.load(metrics.ROOT / 'quality-dashboard/ci-policy.json')['profiles'][profile_id]
    result = hashlib.sha256()
    for name in POLICY_FILES[profile_id]:
        digest = hashlib.sha256(api.source(commit, name)).hexdigest()
        entry = expected[name]
        baseline = entry['baseline'] if isinstance(entry, dict) else entry
        approved = baseline if isinstance(baseline, list) else [baseline]
        if isinstance(entry, dict):
            # Reviewed orchestration changes can keep the existing metric fingerprint.
            approved = approved + entry['aliases']
        metrics.require(digest in approved, f'Source configuration differs from reviewed profile {profile_id}: {name}; create a new profile before collecting')
        semantic_digest = hashlib.sha256('\0'.join(sorted(baseline)).encode()).hexdigest() if isinstance(baseline, list) else baseline
        result.update(name.encode() + b'\0' + semantic_digest.encode() + b'\0')
    return result.hexdigest()


def collection_specs(workflow, attempt):
    if workflow == 'merge-tests.yml':
        return [
            ('backend', 'coverage', 'backend-coverage-v1', 'code-coverage-backend', 'backend-tests', 'coverage.cobertura.xml'),
            ('frontend', 'coverage', 'frontend-coverage-v1', 'code-coverage-frontend', 'frontend-build', 'coverage-summary.json'),
            ('api', 'playwright', 'playwright-api-regression-v1', 'csharp-preview-results-api', 'Acceptance (api)', 'results.json'),
            ('ui', 'playwright', 'playwright-ui-regression-v1', 'csharp-preview-results-ui', 'Acceptance (ui)', 'results.json'),
            ('backend', 'trx', 'backend-execution-v1', 'csharp-test-results', 'backend-tests', 'results.trx'),
            ('frontend', 'junit', 'frontend-execution-v1', 'frontend-test-results', 'frontend-build', 'junit.xml'),
        ]
    return [
        ('backend', 'mutation', 'backend-mutation-v1', f'mutation-backend-{attempt}', 'Backend mutation tests (advisory score)', 'mutation-report.json'),
        ('frontend', 'mutation', 'frontend-mutation-v1', f'mutation-frontend-{attempt}', 'Frontend mutation tests (advisory score)', 'mutation-report.json'),
        ('backend', 'coverage', 'backend-coverage-hand-authored-v1', f'coverage-backend-hand-authored-{attempt}', 'Backend hand-authored coverage', 'coverage.cobertura.xml'),
        ('frontend', 'mutation', 'frontend-history-mutation-v1', f'mutation-frontend-history-{attempt}', 'Frontend history mutation tests', 'mutation-report.json'),
    ]


def metric_names(kind, profile_id):
    if kind == 'mutation':
        return ['mutation']
    if kind in metrics.EXECUTION_KINDS:
        return ['passRate']
    return [metric for metric, _ in metrics.coverage_measures(profile_id)]


def profile_family(profile_id):
    return {'frontend-coverage-v2': 'frontend-coverage-v1',
            'frontend-mutation-v2': 'frontend-mutation-v1'}.get(profile_id, profile_id)


def frontend_profile(api, commit, kind):
    # Preserve the old profile only for its reviewed manifest. The current
    # profile still checks its full policy before any score is accepted.
    legacy = f'frontend-{kind}-v1'
    expected = metrics.load(metrics.ROOT / 'quality-dashboard/ci-policy.json')['profiles'][legacy][FRONTEND_MANIFEST]
    actual = hashlib.sha256(api.source(commit, FRONTEND_MANIFEST)).hexdigest()
    return legacy if actual == expected else f'frontend-{kind}-v2'


def documentation_only_run(jobs):
    return any(job['name'].split(' / ')[-1] == 'build-and-test' and job['conclusion'] == 'success'
               and any(step['name'] == 'Documentation-only changes' and step['conclusion'] == 'success'
                       for step in job.get('steps', []))
               for job in jobs)


def collect_run(api, run, workflow, repository, retained=None):
    attempt = run['run_attempt']
    metrics.require(type(attempt) is int and attempt > 0, 'Invalid source attempt')
    attempt_run = api.request(f'/actions/runs/{run["id"]}/attempts/{attempt}')
    metrics.require(attempt_run['head_sha'] == run['head_sha'] and attempt_run['run_attempt'] == attempt, 'Run attempt metadata mismatch')
    jobs = api.pages(f'/actions/runs/{run["id"]}/attempts/{attempt}/jobs', 'jobs')
    if workflow == 'merge-tests.yml' and documentation_only_run(jobs):
        return copy.deepcopy(EMPTY), []
    artifacts = api.pages(f'/actions/runs/{run["id"]}/artifacts', 'artifacts')
    contexts = {'repository': api.repository, 'ref': 'refs/heads/' + repository['default_branch'], 'environment': 'ubuntu-24.04',
                'run': {'id': str(run['id']), 'workflow': workflow, 'attempt': attempt, 'startedAt': attempt_run['run_started_at'],
                        'commit': run['head_sha'], 'conclusion': run['conclusion']}}
    metrics.context(contexts)
    records, issues = [], []
    frontend_coverage = frontend_profile(api, run['head_sha'], 'coverage') if workflow == 'merge-tests.yml' else None
    for layer, kind, profile_id, name, job_name, filename in collection_specs(workflow, attempt):
        if layer == 'frontend' and kind == 'coverage':
            profile_id = frontend_coverage
        elif profile_id == 'frontend-mutation-v1':
            profile_id = frontend_profile(api, run['head_sha'], 'mutation')
        selected = metrics.profile(profile_id)
        existing = [r for r in (retained or []) if r['series']['layer'] == layer and r['series']['profile'] == profile_id]
        if set(metric_names(kind, profile_id)) <= {r['series']['metric'] for r in existing}:
            metrics.require(all(r['run'] == metrics.context(contexts)['run'] for r in existing), 'Retained source identity mismatch')
            records.extend(existing)
            if any(r['status'] == 'invalid' for r in existing): issues.append(f'{profile_id}: retained invalid report')
            continue
        candidates = [a for a in artifacts if a['name'] == name and metrics.timestamp(a['created_at']) >= metrics.timestamp(attempt_run['run_started_at'])]
        matching_jobs = [job for job in jobs if job['name'].split(' / ')[-1] == job_name]
        metrics.require(len(matching_jobs) <= 1, f'Ambiguous source job: {job_name}')
        if not matching_jobs:
            result = metrics.collect(None, selected, contexts, status='skipped', reason='Layer was not executed in this run attempt')
            records.extend(result['records'])
            continue
        job_state = matching_jobs[0]['conclusion']
        requires_completed_job = kind in {'trx', 'junit'} or profile_id == 'frontend-coverage-v2'
        if kind == 'junit' and frontend_coverage == 'frontend-coverage-v1':
            result = metrics.collect(None, selected, contexts, status='unavailable', reason='Legacy Jest producer lacks file-keyed test results')
        elif not candidates or all(a['expired'] for a in candidates) or (requires_completed_job and job_state in {'skipped', 'cancelled'}):
            state = 'skipped' if job_state == 'skipped' else ('cancelled' if job_state == 'cancelled' else 'unavailable')
            reason = {'skipped': 'Source layer skipped', 'cancelled': 'Source layer cancelled'}.get(state, 'Source artifact unavailable or expired')
            result = metrics.collect(None, selected, contexts, status=state, reason=reason)
        elif profile_id == 'frontend-coverage-v2' and not any(
                step['name'] == 'Frontend tests' and step['conclusion'] == 'success' for step in matching_jobs[0].get('steps', [])):
            result = metrics.collect(None, selected, contexts, status='unavailable',
                                     reason='Full Jest test step did not succeed; coverage is ineligible')
        else:
            try:
                metrics.require(len(candidates) == 1, f'Ambiguous artifact {name}')
                artifact = candidates[0]
                source = artifact['workflow_run']
                metrics.require(source['id'] == run['id'] and source['repository_id'] == repository['id']
                                and source['head_repository_id'] == repository['id'] and source['head_sha'] == run['head_sha'], 'Artifact origin mismatch')
                metrics.require(artifact['size_in_bytes'] <= LIMIT, 'Source archive exceeds size limit')
                policy_hash = policy(api, run['head_sha'], profile_id)
                raw = api.request(f'/actions/artifacts/{artifact["id"]}/zip', raw=True)
                archive_hash = hashlib.sha256(raw).hexdigest()
                if artifact.get('digest'):
                    metrics.require(artifact['digest'] == 'sha256:' + archive_hash, 'Artifact archive digest mismatch')
                with read_zip(raw) as archive, tempfile.TemporaryDirectory() as directory:
                    path = Path(directory) / filename
                    path.write_bytes(trx_member(archive) if kind == 'trx' else member(archive, path.name))
                    summary = None
                    runtime = 'Not exported by historical coverage workflow'
                    if kind == 'mutation':
                        summary = Path(directory) / 'summary.json'
                        summary.write_bytes(member(archive, 'summary.json'))
                        runtime = metrics.load(summary)['runtimeVersion']
                    if kind == 'playwright': runtime = 'Node patch version not exported by Playwright report'
                    if kind in {'trx', 'junit'}: runtime = 'Runtime patch version not exported by execution report'
                    result = metrics.collect(path, selected, contexts, summary)
                for record in result['records']:
                    record['provenance'].update({'policyFingerprint': policy_hash, 'archiveSha256': archive_hash,
                                                'artifactId': str(artifact['id']), 'artifactExpiresAt': artifact['expires_at'], 'runtimeVersion': runtime})
            except (ValueError, KeyError, TypeError, AttributeError, OSError, ET.ParseError, zipfile.BadZipFile) as error:
                # Metadata is trusted; invalid source report becomes an explicit gap plus a failed reporting job.
                issues.append(f'{profile_id}: {error}')
                result = metrics.collect(None, selected, contexts, status='invalid', reason='Source report failed integrity/profile validation; see reporting job')
        records.extend(result['records'])
    return metrics.document({'schemaVersion': 1, 'records': records}), issues


class HistoryStore:
    def __init__(self, api):
        self.api = api

    def read(self):
        try:
            sha = self.api.request('/git/ref/heads/' + HISTORY_BRANCH)['object']['sha']
        except APIError as error:
            if error.status == 404:
                return None, None, copy.deepcopy(EMPTY)
            raise
        commit = self.api.request('/git/commits/' + sha)
        tree_id = commit['tree']['sha']
        tree = self.api.request('/git/trees/' + tree_id)
        metrics.require(not tree.get('truncated'), 'History tree is truncated')
        entries = {entry['path']: entry for entry in tree['tree']}
        metrics.require(set(entries) <= {'history.json', 'README.md'} and 'history.json' in entries, 'Unexpected durable history layout')
        entry = entries['history.json']
        metrics.require(entry['type'] == 'blob' and entry['mode'] == '100644', 'Invalid history file type')
        blob = self.api.request('/git/blobs/' + entry['sha'])
        metrics.require(blob['encoding'] == 'base64' and blob['size'] <= metrics.MAX_BYTES, 'History blob exceeds limit or has invalid encoding')
        raw = base64.b64decode(blob['content'], validate=False)
        metrics.require(len(raw) <= metrics.MAX_BYTES, 'Decoded history exceeds limit')
        history = metrics.document(json.loads(raw))
        for record in history['records']:
            metrics.require(record['series']['repository'] == self.api.repository, 'Cross-repository durable history')
        return sha, tree_id, history

    def update(self, incoming):
        for retry in range(5):
            sha, tree_id, previous = self.read()
            combined = metrics.merge(previous, incoming)
            if combined == previous:
                return sha, combined, False
            payload = json.dumps(combined, sort_keys=True, indent=2, allow_nan=False).encode()
            metrics.require(len(payload) <= metrics.MAX_BYTES, 'History exceeds storage limit; migrate explicitly, never reset it')
            blob = self.api.request('/git/blobs', 'POST', {'content': base64.b64encode(payload).decode(), 'encoding': 'base64'})
            body = {'tree': [{'path': 'history.json', 'mode': '100644', 'type': 'blob', 'sha': blob['sha']}]}
            if tree_id:
                body['base_tree'] = tree_id
            tree = self.api.request('/git/trees', 'POST', body)
            commit = self.api.request('/git/commits', 'POST', {'message': 'Update validated quality metric history', 'tree': tree['sha'], 'parents': [sha] if sha else []})
            try:
                if sha:
                    result = self.api.request('/git/refs/heads/' + HISTORY_BRANCH, 'PATCH', {'sha': commit['sha'], 'force': False})
                else:
                    result = self.api.request('/git/refs', 'POST', {'ref': 'refs/heads/' + HISTORY_BRANCH, 'sha': commit['sha']})
                metrics.require(result['object']['sha'] == commit['sha'], 'History ref update returned an unexpected commit')
                return commit['sha'], combined, True
            except APIError as error:
                if error.status not in {409, 422} or retry == 4:
                    raise
                # A concurrent append can only reject the non-force update, never overwrite another writer.
                time.sleep(.2 * (retry + 1))
        raise ValueError('History update retry budget exhausted')


def eligible_ids(api, repository):
    ids = []
    for workflow in WORKFLOWS:
        runs = api.request(f'/actions/workflows/{workflow}/runs?branch={quote(repository["default_branch"], safe="")}&status=completed&per_page=1')['workflow_runs']
        if runs:
            ids.append(str(runs[0]['id']))
    return ids


def persist_guard(repository, api):
    if os.environ.get('GITHUB_ACTIONS') == 'true':
        metrics.require(os.environ.get('GITHUB_REPOSITORY') == api.repository, 'Publisher repository mismatch')
        metrics.require(os.environ.get('GITHUB_REF') == 'refs/heads/' + repository['default_branch'], 'CI history writer must execute on the default branch')
        metrics.require(os.environ.get('GITHUB_EVENT_NAME') in {'workflow_run', 'workflow_dispatch'}, 'PR events cannot publish durable history')


def synchronize(api, run_ids, output, persist=False):
    repository = api.request('')
    metrics.require(repository['full_name'].lower() == api.repository.lower(), 'Repository identity mismatch')
    if persist:
        persist_guard(repository, api)
    ids = run_ids or eligible_ids(api, repository)
    metrics.require(bool(ids), 'No completed eligible source runs')
    store = HistoryStore(api)
    previous_commit, _, previous = store.read()
    incoming, issues = copy.deepcopy(EMPTY), []
    for run_id in dict.fromkeys(ids):
        run, workflow = verify_run(api, run_id, repository)
        retained = [r for r in previous['records'] if r['run']['id'] == str(run['id']) and r['run']['attempt'] == run['run_attempt'] and r['run']['workflow'] == workflow]
        retained_profiles = {profile_family(r['series']['profile']): r['series']['profile'] for r in retained}
        expected = {(profile, metric) for _, kind, profile, *_ in collection_specs(workflow, run['run_attempt'])
                    for metric in metric_names(kind, retained_profiles.get(profile, profile))}
        present = {(profile_family(r['series']['profile']), r['series']['metric']) for r in retained}
        if expected <= present:
            metrics.require(all(r['run']['commit'] == run['head_sha'] and r['run']['conclusion'] == run['conclusion'] for r in retained), 'Retained source identity differs from completed run')
            snapshot = {'schemaVersion': 1, 'records': retained}
            errors = [f'Source {run_id} retains an invalid metric record'] if any(r['status'] == 'invalid' for r in retained) else []
        else:
            snapshot, errors = collect_run(api, run, workflow, repository, retained)
        incoming = metrics.merge(incoming, snapshot)
        issues.extend(errors)
    if persist:
        commit, history, changed = store.update(incoming)
    else:
        commit = previous_commit
        history, changed = metrics.merge(previous, incoming), False
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    metrics.write(output / 'history.json', history)
    (output / 'index.html').write_text(dashboard.render(history, 'refs/heads/' + repository['default_branch']), encoding='utf-8')
    metadata = {'historyBranch': HISTORY_BRANCH, 'historyCommit': commit, 'historyChanged': changed,
                'sourceRuns': ids, 'records': len(history['records']), 'persisted': persist, 'issues': issues}
    metrics.write(output / 'collection.json', metadata)
    summary = f'## Quality dashboard\n\n{len(history["records"])} retained metric records. History: `{HISTORY_BRANCH}` at `{commit or "not created"}`.\n\n'
    summary += 'Download the **quality-dashboard** artifact and open `index.html`. It includes compact history and provenance.\n\n'
    summary += 'PR previews are read-only; only eligible default-branch source runs enter durable history.\n'
    if issues:
        summary += '\nIntegrity failures (invalid scores shown as gaps):\n' + ''.join('- ' + issue.replace('\n', ' ') + '\n' for issue in issues)
    (output / 'summary.md').write_text(summary)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as stream:
            stream.write(summary)
    print(json.dumps(metadata, indent=2))
    return 1 if issues else 0



def default_repository():
    if os.environ.get('GITHUB_REPOSITORY'):
        return os.environ['GITHUB_REPOSITORY']
    try:
        remote = subprocess.check_output(['git', '-C', str(metrics.ROOT), 'remote', 'get-url', 'origin'], text=True, stderr=subprocess.PIPE).strip()
    except (OSError, subprocess.CalledProcessError):
        return None
    for prefix in ['https://github.com/', 'git@github.com:']:
        if remote.startswith(prefix):
            return remote[len(prefix):].removesuffix('.git')
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repository', default=default_repository())
    parser.add_argument('--run-id', action='append', default=[], help='Completed default-branch source run; repeatable; default latest per supported workflow')
    parser.add_argument('--persist', action='store_true', help='Append only to the fixed quality-history data branch')
    parser.add_argument('--output', default=str(metrics.ROOT / 'artifacts/quality-dashboard/ci'))
    args = parser.parse_args()
    try:
        metrics.require(bool(args.repository), '--repository is required outside GitHub Actions')
        return synchronize(GitHub(args.repository), args.run_id, args.output, args.persist)
    except (ValueError, KeyError, TypeError, AttributeError, OSError, APIError, subprocess.TimeoutExpired) as error:
        parser.exit(1, f'Quality CI: {error}\n')


if __name__ == '__main__':
    raise SystemExit(main())
