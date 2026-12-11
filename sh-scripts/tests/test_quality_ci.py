"""CI provenance, hostile artifacts and concurrent durable-history regressions."""
import base64
import copy
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch
import zipfile

SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))
import quality_ci as ci
import quality_metrics as metrics
from ci_changed_paths import docs_only

REPOSITORY = {'id': 1, 'full_name': 'ravs788/todo-solution', 'default_branch': 'main'}


def zip_bytes(entries):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, 'w') as archive:
        for name, value in entries:
            archive.writestr(name, value)
    return stream.getvalue()


def record(run_id='100', value=80):
    return {'schemaVersion': 1,
            'series': {'repository': REPOSITORY['full_name'], 'ref': 'refs/heads/main', 'environment': 'ubuntu-24.04',
                       'profile': 'frontend-coverage-v1', 'metric': 'line', 'layer': 'frontend', 'suite': 'jest-full', 'tool': 'jest@30.5.2', 'scope': 'Synthetic test fixture'},
            'run': {'id': run_id, 'workflow': 'merge-tests.yml', 'attempt': 1, 'startedAt': '2026-12-10T10:00:00Z', 'commit': 'a'*40, 'conclusion': 'success'},
            'status': 'valid', 'reason': None, 'counts': {'covered': value, 'total': 100}, 'value': value,
            'provenance': {'reportSha256': 'b'*64}}


def document(*records):
    return {'schemaVersion': 1, 'records': list(records)}


TRX = b"""<TestRun xmlns="http://microsoft.com/schemas/VisualStudio/TeamTest/2010">
<Times start="2026-12-10T10:00:00Z" finish="2026-12-10T10:00:01Z"/>
<Results><UnitTestResult testId="one" outcome="Passed"/><UnitTestResult testId="two" outcome="NotExecuted"/></Results>
<ResultSummary outcome="Completed"><Counters total="2" executed="1" passed="1" failed="0"/></ResultSummary>
</TestRun>"""
JUNIT = b"""<testsuites time="1" tests="3" errors="0" failures="1">
<testsuite tests="3" errors="0" failures="1" skipped="1">
<testcase file="unit.js" classname="Unit" name="one"/>
<testcase file="unit.js" classname="Unit" name="two"><failure>private text</failure></testcase>
<testcase file="unit.js" classname="Unit" name="three"><skipped/></testcase>
</testsuite></testsuites>"""


class SourceAPI:
    repository = REPOSITORY['full_name']

    def __init__(self):
        self.run = {'id': 100, 'workflow_id': 2, 'path': '.github/workflows/merge-tests.yml', 'name': 'Merge Regression Suite',
                    'repository': {'id': 1}, 'head_repository': {'id': 1}, 'head_branch': 'main', 'event': 'push',
                    'status': 'completed', 'conclusion': 'success', 'head_sha': 'a'*40, 'run_attempt': 1, 'run_started_at': '2026-12-10T10:00:00Z'}
        xml = b'<coverage lines-covered="3" lines-valid="4" branches-covered="1" branches-valid="2"/>'
        frontend = json.dumps({'total': {'lines': {'covered': 3, 'total': 4}, 'branches': {'covered': 1, 'total': 2},
                                                  'statements': {'covered': 5, 'total': 6}, 'functions': {'covered': 7, 'total': 8}}}).encode()
        def playwright(project):
            return json.dumps({'config': {'version': '1.55.1', 'metadata': {'backend': 'csharp'}, 'shard': None, 'projects': [{'name': project, 'repeatEach': 1}]},
                'errors': [], 'suites': [{'specs': [{'id': 'case-one', 'tests': [{'projectName': project, 'projectId': project, 'expectedStatus': 'passed', 'status': 'expected', 'results': [{'retry': 0, 'status': 'passed'}]}]}]}],
                'stats': {'expected': 1, 'unexpected': 0, 'flaky': 0, 'skipped': 0, 'duration': 100.5}}).encode()
        self.zips = {1: zip_bytes([('one/coverage.cobertura.xml', xml), ('copy/coverage.cobertura.xml', xml)]),
                     2: zip_bytes([('coverage-summary.json', frontend)]),
                     3: zip_bytes([('csharp/results.json', playwright('api'))]), 4: zip_bytes([('csharp/results.json', playwright('ui'))]),
                     5: zip_bytes([('run-2026.trx', TRX), ('other/coverage.cobertura.xml', xml)]),
                     6: zip_bytes([('junit.xml', JUNIT)])}
        self.jobs = [{'name': 'run-regression-tests / backend-tests', 'conclusion': 'success'},
                     {'name': 'run-regression-tests / frontend-build', 'conclusion': 'success',
                      'steps': [{'name': 'Frontend tests', 'conclusion': 'success'}]},
                     {'name': 'run-regression-tests / Acceptance (api)', 'conclusion': 'success'},
                     {'name': 'run-regression-tests / Acceptance (ui)', 'conclusion': 'success'}]
        self.artifacts = []
        names = ['code-coverage-backend', 'code-coverage-frontend', 'csharp-preview-results-api',
                 'csharp-preview-results-ui', 'csharp-test-results', 'frontend-test-results']
        for index, name in enumerate(names, 1):
            self.artifacts.append({'id': index, 'name': name, 'size_in_bytes': len(self.zips[index]),
                'expired': False, 'created_at': '2026-12-10T10:01:00Z', 'expires_at': '2026-12-17T10:01:00Z',
                'digest': 'sha256:' + hashlib.sha256(self.zips[index]).hexdigest(),
                'workflow_run': {'id': 100, 'repository_id': 1, 'head_repository_id': 1, 'head_sha': 'a'*40}})

    def request(self, path, method='GET', body=None, raw=False):
        if path == '' or path == '/repo':
            return REPOSITORY
        if path.startswith('/actions/runs/100'):
            return self.run
        if path.startswith('/actions/workflows/'):
            return {'id': 2, 'path': '.github/workflows/merge-tests.yml', 'name': 'Merge Regression Suite'}
        if path.startswith('/actions/artifacts/'):
            return self.zips[int(path.split('/')[3])]
        raise AssertionError(path)

    def pages(self, path, field):
        return self.jobs if field == 'jobs' else self.artifacts

    def source(self, commit, name):
        return (metrics.ROOT / name).read_bytes()


class CollectionTests(unittest.TestCase):
    def collect(self, api):
        return ci.collect_run(api, api.run, 'merge-tests.yml', REPOSITORY)

    def test_authentic_shapes_reconcile_and_identical_native_copies_are_not_summed(self):
        output, issues = self.collect(SourceAPI())
        self.assertEqual(issues, [])
        self.assertEqual([r['value'] for r in output['records']], [75, 50, 75, 50, 83.33333333333333, 87.5, 100, 100, 100, 50])
        self.assertEqual(output['records'][-1]['counts']['details']['skipped'], 1)
        self.assertNotIn('private text', json.dumps(output))
        self.assertEqual(output['records'][0]['counts']['total'], 4)
        self.assertEqual(output['records'][0]['provenance']['artifactId'], '1')
        self.assertIn('policyFingerprint', output['records'][0]['provenance'])

    def test_current_frontend_coverage_uses_a_separate_profile(self):
        api = SourceAPI()
        output, issues = self.collect(api)
        self.assertEqual(issues, [])
        frontend = [r for r in output['records'] if r['series']['layer'] == 'frontend']
        self.assertEqual([r['series']['profile'] for r in frontend],
                         ['frontend-coverage-v2'] * 4 + ['frontend-execution-v1'])
        self.assertEqual(ci.frontend_profile(api, 'a' * 40, 'mutation'), 'frontend-mutation-v2')
        self.assertNotEqual(ci.policy(api, 'a' * 40, 'frontend-coverage-v2'),
                            ci.policy(api, 'a' * 40, 'frontend-mutation-v2'))

    def test_legacy_manifest_keeps_existing_profile_ids(self):
        source = SourceAPI()
        manifest = b'{"devDependencies":{"jest-environment-jsdom":"30.5.2"}}'
        baseline = {ci.FRONTEND_MANIFEST: hashlib.sha256(manifest).hexdigest()}
        review = {'profiles': {'frontend-coverage-v1': baseline, 'frontend-mutation-v1': baseline}}
        with patch.object(source, 'source', return_value=manifest), patch.object(metrics, 'load', return_value=review):
            self.assertEqual(ci.frontend_profile(source, 'a' * 40, 'coverage'), 'frontend-coverage-v1')
            self.assertEqual(ci.frontend_profile(source, 'a' * 40, 'mutation'), 'frontend-mutation-v1')

    def test_jest_coverage_requires_the_test_step_to_pass(self):
        for test_state, expected in (('failure', 'unavailable'), ('success', 'valid')):
            api = SourceAPI()
            frontend_job = api.jobs[1]
            frontend_job['conclusion'] = 'failure'
            frontend_job['steps'][0]['conclusion'] = test_state
            with self.subTest(test_state=test_state):
                report, issues = self.collect(api)
                self.assertEqual(issues, [])
                coverage = [record for record in report['records'] if record['series']['profile'] == 'frontend-coverage-v2']
                self.assertEqual([record['status'] for record in coverage], [expected] * 4)
                if test_state == 'failure':
                    self.assertTrue(all(record['value'] is None for record in coverage))

    def test_changed_dom_environment_cannot_fill_a_current_profile(self):
        api = SourceAPI()
        original_source = api.source
        with patch.object(api, 'source', side_effect=lambda commit, name:
                          b'changed environment' if name == 'todo-frontend/src/test/BrowserEnvironment.cjs'
                          else original_source(commit, name)):
            output, issues = self.collect(api)
            self.assertTrue(any('frontend-coverage-v2' in issue for issue in issues))
            frontend = [r for r in output['records'] if r['series']['layer'] == 'frontend']
            self.assertEqual([r['status'] for r in frontend], ['invalid'] * 5)
            with self.assertRaises(ValueError):
                ci.policy(api, 'a' * 40, 'frontend-mutation-v2')

    def test_execution_setup_errors_and_ambiguous_reports_cannot_score(self):
        for member, data, expected in (
            ('junit.xml', JUNIT.replace(b'errors="0"', b'errors="1"', 1), 'unavailable'),
            ('junit.xml', JUNIT.replace(b'<failure>private text</failure>', b'<rerunFailure/>'), 'invalid'),
            ('junit.xml', JUNIT.replace(b'name="two"', b'name="one"'), 'invalid'),
            ('run.trx', TRX.replace(b'outcome="Completed"', b'outcome="Aborted"'), 'unavailable'),
        ):
            api = SourceAPI()
            index = 5 if member.endswith('.trx') else 6
            archive = zip_bytes([(member, data)])
            api.zips[index] = archive
            api.artifacts[index - 1].update(digest='sha256:' + hashlib.sha256(archive).hexdigest(),
                                            size_in_bytes=len(archive))
            with self.subTest(member=member, expected=expected):
                output, issues = self.collect(api)
                record = next(row for row in output['records'] if row['provenance'].get('artifactId') == str(index)
                              or row['series']['profile'] == ('backend-execution-v1' if index == 5 else 'frontend-execution-v1'))
                self.assertEqual(record['status'], expected)
                self.assertIsNone(record['value'])
                self.assertEqual(bool(issues), expected == 'invalid')

    def test_documentation_only_run_does_not_collect_artifacts_or_score_gaps(self):
        api = SourceAPI()
        jobs = [{'name': 'run-regression-tests / build-and-test', 'conclusion': 'success',
                 'steps': [{'name': 'Documentation-only changes', 'conclusion': 'success'}]}]
        api.pages = Mock(side_effect=lambda path, field: jobs if field == 'jobs' else self.fail('Unexpected artifacts request'))
        snapshot, issues = self.collect(api)
        self.assertEqual(snapshot, document())
        self.assertEqual(issues, [])

    def test_skipped_marker_step_does_not_hide_executed_tests(self):
        api = SourceAPI()
        api.jobs.append({'name': 'run-regression-tests / build-and-test', 'conclusion': 'success',
                         'steps': [{'name': 'Documentation-only changes', 'conclusion': 'skipped'}]})
        snapshot, issues = self.collect(api)
        self.assertEqual(len(snapshot['records']), 10)
        self.assertEqual(issues, [])

    def test_fork_pr_wrong_workflow_and_incomplete_runs_are_rejected(self):
        for key, value in [('event', 'pull_request'), ('head_branch', 'feature'), ('status', 'in_progress'),
                           ('path', '.github/workflows/other/merge-tests.yml'), ('head_repository', {'id': 2})]:
            api = SourceAPI()
            api.run[key] = value
            with self.subTest(key=key), self.assertRaises(ValueError):
                ci.verify_run(api, '100', REPOSITORY)

    def test_dynamic_run_title_does_not_replace_registered_workflow_identity(self):
        api = SourceAPI()
        api.run['name'] = 'An arbitrary display title'
        self.assertEqual(ci.verify_run(api, '100', REPOSITORY)[1], 'merge-tests.yml')

    def test_ci_path_classification_requires_every_record_to_be_ordinary_markdown(self):
        markdown = b':100644 100644 a b M\0docs/line\nbreak.md\0'
        for diff, expected in (
            (markdown, True),
            (markdown + b':100644 000000 a 0 D\0src/renamed.py\0', False),
            (markdown + b':000000 120000 0 a A\0docs/link.md\0', False),
            (markdown + b':100644 100755 a b M\0README.md\0', False),
            (b'', False),
        ):
            with self.subTest(diff=diff), patch('ci_changed_paths.subprocess.run', return_value=Mock(stdout=diff)):
                self.assertIs(docs_only('a' * 40, 'b' * 40), expected)

    def test_unavailable_diff_does_not_skip_ci(self):
        with patch('ci_changed_paths.subprocess.run', side_effect=subprocess.CalledProcessError(128, ['git', 'diff'])):
            self.assertFalse(docs_only('a' * 40, 'b' * 40))

    def test_expired_missing_and_skipped_layers_stay_gaps(self):
        api = SourceAPI()
        api.artifacts[0]['expired'] = True
        api.artifacts = api.artifacts[:1]
        api.jobs[1]['conclusion'] = 'skipped'
        output, issues = self.collect(api)
        self.assertFalse(issues)
        self.assertEqual([r['status'] for r in output['records']], ['unavailable', 'unavailable', 'skipped', 'skipped', 'skipped', 'skipped',
                          'unavailable', 'unavailable', 'unavailable', 'skipped'])
        self.assertTrue(all(r['value'] is None for r in output['records']))

    def test_partial_rerun_does_not_reuse_unexecuted_layer(self):
        api = SourceAPI()
        api.jobs.pop()
        output, _ = self.collect(api)
        ui = next(record for record in output['records'] if record['series']['layer'] == 'ui')
        self.assertEqual(ui['status'], 'skipped')
        self.assertIn('not executed', ui['reason'])

    def test_artifacts_from_old_attempt_cannot_supply_current_scores(self):
        api = SourceAPI()
        api.run.update(run_attempt=2, run_started_at='2026-12-11T10:00:00Z')
        output, issues = self.collect(api)
        self.assertTrue(all(r['status'] == 'unavailable' for r in output['records']))
        self.assertFalse(issues)

    def test_forged_origins_archive_hashes_and_profiles_produce_invalid_gaps(self):
        for alteration in ['origin', 'digest', 'profile']:
            api = SourceAPI()
            if alteration == 'origin': api.artifacts[0]['workflow_run']['head_repository_id'] = 2
            if alteration == 'digest': api.artifacts[0]['digest'] = 'sha256:' + '0'*64
            if alteration == 'profile': api.source = lambda *args: b'changed config'
            with self.subTest(alteration=alteration):
                output, issues = self.collect(api)
                self.assertTrue(issues)
                self.assertEqual(output['records'][0]['status'], 'invalid')
                self.assertIsNone(output['records'][0]['value'])

    def test_malformed_native_xml_becomes_an_explicit_invalid_gap(self):
        api = SourceAPI()
        api.zips[1] = zip_bytes([('coverage.cobertura.xml', b'<coverage')])
        api.artifacts[0]['digest'] = 'sha256:' + hashlib.sha256(api.zips[1]).hexdigest()
        output, issues = self.collect(api)
        self.assertTrue(issues)
        self.assertEqual(output['records'][0]['status'], 'invalid')

    def test_nonidentical_native_copies_are_ambiguous(self):
        raw = zip_bytes([('a/coverage.xml', b'first'), ('b/coverage.xml', b'second')])
        with ci.read_zip(raw) as archive, self.assertRaises(ValueError):
            ci.member(archive, 'coverage.xml')

    def test_only_selected_report_members_are_decompressed_and_bounded(self):
        with ci.read_zip(zip_bytes([('report.json', b'{}'), ('large.log', b'log')])) as archive:
            archive.getinfo('large.log').file_size = metrics.MAX_BYTES * 100
            self.assertEqual(ci.member(archive, 'report.json'), b'{}')
            archive.getinfo('report.json').file_size = metrics.MAX_BYTES + 1
            with self.assertRaises(ValueError):
                ci.member(archive, 'report.json')

    def test_unsafe_archive_paths_are_rejected_without_extraction(self):
        for name in ['../history.json', '/absolute.json', 'back\\slash.json']:
            with self.subTest(name=name), self.assertRaises(ValueError):
                ci.read_zip(zip_bytes([(name, b'payload')]))

    def test_reviewed_workflow_aliases_share_one_execution_policy(self):
        retained_fingerprint = '323b6fefb403f409f50640488ce5d390ea3aea8fed0842f3e5656cc672510233'
        for project in ('api', 'ui'):
            with self.subTest(project=project):
                self.assertEqual(ci.policy(SourceAPI(), 'a'*40, f'playwright-{project}-regression-v1'), retained_fingerprint)

    def test_policy_changes_cannot_silently_reuse_the_same_series(self):
        first, later = record('100'), record('101')
        first['provenance']['policyFingerprint'] = 'a'*64
        later['provenance']['policyFingerprint'] = 'b'*64
        with self.assertRaises(ValueError):
            metrics.merge(document(first, later))

    def test_new_execution_series_do_not_refetch_expired_retained_coverage(self):
        api = SourceAPI()
        original, _ = self.collect(api)
        retained = original['records'][:6]
        for artifact in api.artifacts[:2]: artifact['expired'] = True
        output, issues = ci.collect_run(api, api.run, 'merge-tests.yml', REPOSITORY, retained)
        self.assertFalse(issues)
        self.assertEqual(output['records'][:6], retained)
        self.assertEqual([r['value'] for r in output['records'][6:]], [100, 100, 100, 50])

    def test_retained_scores_survive_raw_artifact_expiry_and_replay(self):
        api = SourceAPI()
        saved, _ = self.collect(api)
        for artifact in api.artifacts:
            artifact['expired'] = True
        with tempfile.TemporaryDirectory() as directory, patch.object(ci.HistoryStore, 'read', return_value=('a'*40, 'tree', saved)), patch.object(ci, 'collect_run', side_effect=AssertionError('Must not re-download recorded attempt')), contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(ci.synchronize(api, ['100'], directory), 0)
            restored = metrics.load(Path(directory)/'history.json')
        self.assertEqual(restored, metrics.merge(saved))
        self.assertTrue(all(r['status'] == 'valid' for r in restored['records']))

    def test_r82_scopes_use_separate_attempt_artifacts(self):
        api = SourceAPI()
        api.jobs = [{'name': job, 'conclusion': 'success'} for job in (
            'Backend hand-authored coverage', 'Frontend history mutation tests',
            'Frontend mutation tests (advisory score)')]
        api.artifacts = []
        cases = [
            ('coverage-backend-hand-authored-1', 'coverage.cobertura.xml',
             b'<coverage lines-covered="654" lines-valid="680" branches-covered="219" branches-valid="232">'
             b'<packages><package><classes><class filename="Program.cs"/></classes></package></packages></coverage>', {}),
        ]
        for artifact_name, killed, total in [('mutation-frontend-history-1', 95, 100), ('mutation-frontend-1', 18, 20)]:
            survivors = total - killed
            mutants = [{'status': 'Killed'}] * killed + [{'status': 'Survived'}] * survivors
            files = {'src/hooks/useCompletionGuard.js': {'mutants': mutants}}
            if artifact_name == 'mutation-frontend-history-1':
                files = {'src/hooks/useCompletionGuard.js': {'mutants': mutants[:20]},
                         'src/hooks/useKeyboardShortcuts.js': {'mutants': mutants[20:]}}
            raw = json.dumps({'files': files}).encode()
            payload = {'reportSha256': hashlib.sha256(raw).hexdigest(), 'commit': 'a' * 40,
                       'githubRunId': '100', 'workingTreeDirty': False, 'layer': 'frontend',
                       'toolVersion': '10.1.1', 'runtimeVersion': 'v24.0.0', 'scopeFingerprint': 'b' * 64,
                       'counts': {'Killed': killed, 'Survived': survivors}}
            cases.append((artifact_name, 'mutation-report.json', raw, {'summary.json': json.dumps(payload).encode()}))
        for index, (name, file, raw, extras) in enumerate(cases, 1):
            archive = zip_bytes([(file, raw), *extras.items()])
            api.zips[index] = archive
            api.artifacts.append({'id': index, 'name': name, 'size_in_bytes': len(archive), 'expired': False,
                                  'created_at': '2026-12-10T10:01:00Z', 'expires_at': '2026-12-17T10:01:00Z',
                                  'digest': 'sha256:' + hashlib.sha256(archive).hexdigest(),
                                  'workflow_run': {'id': 100, 'repository_id': 1, 'head_repository_id': 1, 'head_sha': 'a' * 40}})

        output, issues = ci.collect_run(api, api.run, 'mutation-tests.yml', REPOSITORY)
        self.assertEqual(issues, [])
        results = {(r['series']['profile'], r['series']['metric']): r for r in output['records']}
        self.assertEqual(results[('backend-coverage-hand-authored-v1', 'branch')]['value'], 100 * 219 / 232)
        self.assertEqual(results[('frontend-mutation-v2', 'mutation')]['value'], 90)
        self.assertEqual(results[('frontend-history-mutation-v1', 'mutation')]['value'], 95)

        # A completion-only report cannot satisfy the history profile even with valid archive provenance.
        history_index = next(item['id'] for item in api.artifacts if item['name'] == 'mutation-frontend-history-1')
        completion_index = next(item['id'] for item in api.artifacts if item['name'] == 'mutation-frontend-1')
        history_artifact = api.artifacts[history_index - 1]
        history_artifact.update(digest='sha256:' + hashlib.sha256(api.zips[completion_index]).hexdigest(),
                                size_in_bytes=len(api.zips[completion_index]))
        api.zips[history_index] = api.zips[completion_index]
        invalid, issues = ci.collect_run(api, api.run, 'mutation-tests.yml', REPOSITORY)
        selected = next(r for r in invalid['records'] if r['series']['profile'] == 'frontend-history-mutation-v1')
        self.assertEqual(selected['status'], 'invalid')
        self.assertIsNone(selected['value'])
        self.assertTrue(any('report files differ' in issue for issue in issues))

        api.run.update(run_attempt=2, run_started_at='2026-12-10T11:00:00Z')
        rerun, issues = ci.collect_run(api, api.run, 'mutation-tests.yml', REPOSITORY)
        self.assertEqual(issues, [])
        self.assertTrue(all(r['value'] is None for r in rerun['records']))

    def test_ci_pr_context_cannot_enter_history_writer(self):
        env = {'GITHUB_ACTIONS': 'true', 'GITHUB_REPOSITORY': REPOSITORY['full_name'],
               'GITHUB_REF': 'refs/pull/10/merge', 'GITHUB_EVENT_NAME': 'pull_request'}
        with patch.dict(ci.os.environ, env), self.assertRaises(ValueError):
            ci.persist_guard(REPOSITORY, SourceAPI())
        env.update(GITHUB_REF='refs/heads/main', GITHUB_EVENT_NAME='workflow_run')
        with patch.dict(ci.os.environ, env):
            ci.persist_guard(REPOSITORY, SourceAPI())


class GitAPI:
    repository = REPOSITORY['full_name']

    def __init__(self, conflicts=0):
        self.calls, self.counter, self.conflicts = [], 0, conflicts
        self.latest = None

    def request(self, path, method='GET', body=None):
        self.calls.append((path, method, body))
        if path in ['/git/blobs', '/git/trees', '/git/commits']:
            self.counter += 1
            self.latest = f'{self.counter:040x}'
            return {'sha': self.latest}
        if method in ['PATCH', 'POST']:
            if self.conflicts:
                self.conflicts -= 1
                raise ci.APIError(422, path)
            return {'object': {'sha': self.latest}}
        raise AssertionError(path)


class HistoryTests(unittest.TestCase):
    def test_compare_and_swap_conflict_reloads_and_retains_both_writers(self):
        api = GitAPI(conflicts=1)
        store = ci.HistoryStore(api)
        store.read = Mock(side_effect=[('a'*40, 'tree1', document(record('100'))),
                                      ('b'*40, 'tree2', document(record('100'), record('102', 90)))])
        with patch.object(ci.time, 'sleep'):
            _, output, changed = store.update(document(record('101', 85)))
        self.assertTrue(changed)
        self.assertEqual({r['run']['id'] for r in output['records']}, {'100', '101', '102'})
        updates = [body for path, method, body in api.calls if method == 'PATCH']
        self.assertTrue(all(body['force'] is False for body in updates))
        commits = [body for path, method, body in api.calls if path == '/git/commits']
        self.assertEqual(commits[-1]['parents'], ['b'*40])

    def test_identical_replay_does_not_write_a_commit(self):
        api = GitAPI()
        store = ci.HistoryStore(api)
        store.read = Mock(return_value=('a'*40, 'tree', document(record())))
        _, _, changed = store.update(document(record()))
        self.assertFalse(changed)
        self.assertEqual(api.calls, [])

    def test_conflicting_immutable_attempt_is_not_overwritten(self):
        api = GitAPI()
        store = ci.HistoryStore(api)
        store.read = Mock(return_value=('a'*40, 'tree', document(record())))
        with self.assertRaises(ValueError):
            store.update(document(record(value=90)))
        self.assertFalse(api.calls)

    def test_only_missing_ref_initializes_empty_history(self):
        for status in [403, 404, 500]:
            api = GitAPI()
            api.request = Mock(side_effect=ci.APIError(status, '/git/ref/heads/quality-history'))
            if status == 404:
                self.assertEqual(ci.HistoryStore(api).read()[2], ci.EMPTY)
            else:
                with self.assertRaises(ci.APIError): ci.HistoryStore(api).read()

    def test_new_branch_is_orphan_and_never_targets_main(self):
        api = GitAPI()
        store = ci.HistoryStore(api)
        store.read = Mock(return_value=(None, None, copy.deepcopy(ci.EMPTY)))
        store.update(document(record()))
        commit = next(body for path, method, body in api.calls if path == '/git/commits')
        ref = next(body for path, method, body in api.calls if path == '/git/refs')
        self.assertEqual(commit['parents'], [])
        self.assertEqual(ref['ref'], 'refs/heads/quality-history')

    def test_corrupt_existing_branch_does_not_reset(self):
        api = GitAPI()
        api.request = Mock(side_effect=[{'object': {'sha': 'a'*40}}, {'tree': {'sha': 'b'*40}},
                                       {'tree': [{'path': 'unexpected.sh', 'type': 'blob'}]}])
        with self.assertRaises(ValueError): ci.HistoryStore(api).read()


if __name__ == '__main__':
    unittest.main()
