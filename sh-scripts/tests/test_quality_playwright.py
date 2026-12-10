"""Pass-rate semantics independent of Playwright execution or running app services."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import quality_metrics as metrics


def case(outcome='expected', expected='passed', statuses=None, project='api'):
    statuses = ['passed'] if statuses is None else statuses
    return {'projectId': project, 'projectName': project, 'status': outcome, 'expectedStatus': expected,
            'results': [{'status': status, 'retry': retry} for retry, status in enumerate(statuses)]}


def report(*cases):
    return {'config': {'version': '1.55.1', 'metadata': {'backend': 'csharp'}, 'shard': None, 'projects': [{'name': 'api', 'repeatEach': 1}]},
            'errors': [], 'suites': [{'suites': [{'specs': [{'id': f'case-{i}', 'tests': [value]} for i, value in enumerate(cases)]}]}],
            'stats': {**{name: sum(c['status'] == name for c in cases) for name in ['expected', 'unexpected', 'skipped', 'flaky']}, 'duration': 1234.5}}


class PlaywrightMetricTests(unittest.TestCase):
    def parse(self, data):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)/'results.json'
            path.write_text(json.dumps(data))
            return metrics.collect(path, metrics.profile('playwright-api-regression-v1'), {
                'repository': 'ravs788/todo-solution', 'ref': 'refs/heads/main', 'environment': 'synthetic-only',
                'run': {'id': '123', 'workflow': 'merge-tests.yml', 'attempt': 1, 'startedAt': '2026-12-10T10:00:00Z', 'commit': 'a'*40, 'conclusion': 'success'}})['records'][0]

    def test_pass_failure_skip_and_duration_counts_reconcile(self):
        value = self.parse(report(case(), case('unexpected', statuses=['failed']), case('skipped', 'skipped', [])))
        self.assertEqual(value['value'], 50)
        self.assertEqual(value['counts']['total'], 2)
        self.assertEqual(value['counts']['details']['skipped'], 1)
        self.assertEqual(value['counts']['details']['totalCases'], 3)
        self.assertEqual(value['counts']['details']['durationMs'], 1234.5)

    def test_retry_pass_counts_once_and_remains_visible_as_flaky(self):
        value = self.parse(report(case('flaky', statuses=['failed', 'passed'])))
        self.assertEqual(value['value'], 100)
        self.assertEqual(value['counts']['total'], 1)
        self.assertEqual(value['counts']['details']['attempts'], 2)
        self.assertEqual(value['counts']['details']['flaky'], 1)

    def test_expected_failure_is_separate_from_passes_and_failures(self):
        value = self.parse(report(case(), case('expected', 'failed', ['failed'])))
        self.assertEqual(value['counts']['details']['expectedFailed'], 1)
        self.assertEqual(value['counts']['covered'], 1)
        self.assertEqual(value['counts']['total'], 1)

    def test_unexpected_pass_is_a_failed_expectation(self):
        value = self.parse(report(case('unexpected', 'failed', ['passed'])))
        self.assertEqual(value['value'], 0)
        self.assertEqual(value['counts']['details']['unexpectedPassed'], 1)

    def test_timeout_and_interruption_remain_visible_without_a_perfect_partial_rate(self):
        value = self.parse(report(case('unexpected', statuses=['timedOut']), case('skipped', statuses=['interrupted'])))
        self.assertIsNone(value['value'])
        self.assertEqual(value['counts']['details']['failed'], 1)
        self.assertEqual(value['counts']['details']['timedOut'], 1)
        self.assertEqual(value['counts']['details']['interrupted'], 1)

    def test_skips_expected_failures_and_empty_reports_cannot_be_perfect_scores(self):
        for data in [report(), report(case('skipped', 'skipped', [])), report(case('expected', 'failed', ['failed']))]:
            with self.subTest(data=data):
                value = self.parse(data)
                self.assertEqual(value['status'], 'unavailable')
                self.assertIsNone(value['value'])

    def test_failed_then_skipped_retry_is_not_counted_as_a_pass(self):
        value = self.parse(report(case('flaky', 'skipped', ['failed', 'skipped'])))
        self.assertIsNone(value['value'])
        self.assertEqual(value['counts']['details']['passed'], 0)
        self.assertEqual(value['counts']['details']['skipped'], 1)
        self.assertEqual(value['counts']['details']['flaky'], 1)

    def test_unexecuted_cases_prevent_a_partial_success_looking_perfect(self):
        value = self.parse(report(case(), case('skipped', 'passed', [])))
        self.assertEqual(value['status'], 'unavailable')
        self.assertEqual(value['counts']['details']['notRun'], 1)
        self.assertIsNone(value['value'])

    def test_global_setup_error_rejects_apparently_passing_cases(self):
        data = report(case())
        data['errors'] = [{'message': 'Synthetic setup error'}]
        with self.assertRaises(ValueError): self.parse(data)

    def test_duplicate_mixed_project_and_missing_attempts_are_rejected(self):
        invalid = []
        duplicate = report(case(), case())
        duplicate['suites'][0]['suites'][0]['specs'][1]['id'] = 'case-0'
        invalid.append(duplicate)
        invalid.extend([report(case(project='ui')), report(case(statuses=[])), report(case('flaky'))])
        for data in invalid:
            with self.subTest(data=data), self.assertRaises(ValueError): self.parse(data)

    def test_stat_version_shard_and_retry_tampering_are_rejected(self):
        baseline = report(case('flaky', statuses=['failed', 'passed']))
        changes = [lambda r:r['stats'].update(flaky=0), lambda r:r['config'].update(version='99'),
                   lambda r:r['config'].update(shard={'current':1,'total':2}),
                   lambda r:r['suites'][0]['suites'][0]['specs'][0]['tests'][0]['results'][1].update(retry=0)]
        for change in changes:
            data = copy.deepcopy(baseline);change(data)
            with self.assertRaises(ValueError): self.parse(data)

    def test_tampered_derived_counts_cannot_enter_history(self):
        value = self.parse(report(case()))
        value['counts']['details']['skipped'] = 10
        with self.assertRaises(ValueError): metrics.document({'schemaVersion':1,'records':[value]})


if __name__ == '__main__':
    unittest.main()
