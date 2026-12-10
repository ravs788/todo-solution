"""Behavioral regression cases for report ingestion and historical statistics."""
import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location('quality_metrics', Path(__file__).resolve().parents[1] / 'quality_metrics.py')
qm = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(qm)


def context(run_id='100', attempt=1):
    return {'repository': 'ravs788/todo-solution', 'ref': 'refs/heads/main', 'environment': 'ubuntu-24.04',
            'run': {'id': run_id, 'workflow': 'tests.yml', 'attempt': attempt,
                    'startedAt': '2026-12-10T10:00:00Z', 'commit': 'a' * 40, 'conclusion': 'success'}}


class MetricTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)

    def source(self, name, content):
        path = self.root / name
        path.write_text(content)
        return path

    def coverage(self, covered=8, total=10, run_id='100', attempt=1):
        source = self.source('jest.json', json.dumps({'total': {'lines': {'covered': covered, 'total': total},
                                                             'branches': {'covered': 1, 'total': 4}}}))
        return qm.collect(source, qm.profile('frontend-coverage-v1'), context(run_id, attempt))

    def test_jest_and_cobertura_use_counts_not_untrusted_percentages(self):
        source = self.source('jest.json', '{"total":{"lines":{"covered":3,"total":4,"pct":100},"branches":{"covered":1,"total":2,"pct":100}}}')
        result = qm.collect(source, qm.profile('frontend-coverage-v1'), context())
        self.assertEqual([r['value'] for r in result['records']], [75, 50])
        source = self.source('coverage.xml', '<coverage lines-covered="3" lines-valid="4" branches-covered="1" branches-valid="2" line-rate="1"/>')
        result = qm.collect(source, qm.profile('backend-coverage-v1'), context())
        self.assertEqual([r['value'] for r in result['records']], [75, 50])

    def test_zero_denominator_is_a_gap_not_perfect_or_zero_coverage(self):
        record = self.coverage(0, 0)['records'][0]
        self.assertEqual(record['status'], 'unavailable')
        self.assertIsNone(record['value'])
        self.assertIn('Zero denominator', record['reason'])

    def test_invalid_counts_and_boolean_counts_are_rejected(self):
        for covered, total in [(11, 10), (-1, 10), (True, 10), (1, 1.5)]:
            with self.subTest(covered=covered, total=total), self.assertRaises(ValueError):
                self.coverage(covered, total)

    def test_xml_entities_and_utf16_are_rejected(self):
        for data in ['<!DOCTYPE coverage [<!ENTITY count "3">]><coverage/>', '<coverage/>'.encode('utf-16')]:
            source = self.root / 'coverage.xml'
            source.write_bytes(data.encode() if isinstance(data, str) else data)
            with self.assertRaises(ValueError):
                qm.parse_coverage(source, 'cobertura')

    def test_json_duplicate_keys_and_nonfinite_numbers_are_rejected(self):
        for text in ['{"schemaVersion":1,"schemaVersion":2}', '{"value":NaN}']:
            with self.assertRaises(ValueError):
                qm.load(self.source('bad.json', text))

    def mutation(self, statuses):
        report = self.source('mutation-report.json', json.dumps({'files': {'hook.js': {'mutants': [{'status': s} for s in statuses]}}}))
        summary = {'reportSha256': qm.digest(report), 'commit': 'a' * 40, 'githubRunId': '100', 'workingTreeDirty': False,
                   'layer': 'frontend', 'toolVersion': '10.1.1', 'scopeFingerprint': 'b' * 64,
                   'counts': {s: statuses.count(s) for s in set(statuses)}}
        path = self.source('summary.json', json.dumps(summary))
        return report, path, summary

    def test_mutation_score_includes_timeouts_but_not_invalid_or_ignored(self):
        report, summary, _ = self.mutation(['Killed', 'Timeout', 'Survived', 'NoCoverage', 'Ignored', 'CompileError', 'RuntimeError'])
        record = qm.collect(report, qm.profile('frontend-mutation-v1'), context(), summary)['records'][0]
        self.assertEqual(record['value'], 50)
        self.assertEqual(record['counts']['covered'], 2)
        self.assertEqual(record['counts']['total'], 4)
        self.assertEqual(record['counts']['details']['Timeout'], 1)

    def test_mutation_provenance_mismatch_cannot_enter_history(self):
        for field, value in [('reportSha256', '0' * 64), ('commit', 'c' * 40), ('githubRunId', '101'),
                             ('workingTreeDirty', True), ('layer', 'backend'), ('toolVersion', '999'),
                             ('counts', {'Killed': 99})]:
            with self.subTest(field=field):
                report, path, summary = self.mutation(['Killed'])
                summary[field] = value
                path.write_text(json.dumps(summary))
                with self.assertRaises(ValueError):
                    qm.collect(report, qm.profile('frontend-mutation-v1'), context(), path)

    def test_mutation_pending_and_no_kill_fail(self):
        for statuses in [['Killed', 'Pending'], [], ['Survived']]:
            report, summary, _ = self.mutation(statuses)
            with self.assertRaises(ValueError):
                qm.collect(report, qm.profile('frontend-mutation-v1'), context(), summary)

    def test_failed_skipped_and_missing_layer_are_explicit_records(self):
        for status in ['failed', 'skipped', 'unavailable', 'cancelled', 'invalid']:
            result = qm.collect(None, qm.profile('backend-coverage-v1'), context(), status=status, reason='Source report not available')
            self.assertEqual([r['status'] for r in result['records']], [status, status])
            self.assertTrue(all(r['value'] is None for r in result['records']))

    def test_extrema_include_older_runs_outside_five_run_window(self):
        documents = [self.coverage(covered, 10, str(100 + i)) for i, covered in enumerate([1, 10, 4, 5, 6, 7, 8])]
        history = qm.merge(*reversed(documents))
        series = next(s for s in qm.summarize(history) if s['series']['metric'] == 'line')
        self.assertEqual(len(series['recent']), 5)
        self.assertEqual(series['minimum']['value'], 10)
        self.assertEqual(series['maximum']['value'], 100)
        self.assertEqual(series['validCount'], 7)
        self.assertEqual(series['delta'], 10)

    def test_authoritative_failed_rerun_does_not_fall_back_to_old_score(self):
        original = self.coverage()
        failed = qm.collect(None, qm.profile('frontend-coverage-v1'), context(attempt=2), status='failed', reason='Test run failed')
        series = qm.summarize(qm.merge(original, failed))[0]
        self.assertEqual(series['runCount'], 1)
        self.assertEqual(series['recent'][0]['run']['attempt'], 2)
        self.assertIsNone(series['maximum'])
        self.assertEqual(len(qm.merge(original, failed)['records']), 4)

    def test_merge_is_idempotent_and_conflicting_attempt_is_rejected(self):
        first = self.coverage()
        self.assertEqual(qm.merge(first, first), qm.merge(first))
        conflict = copy.deepcopy(first)
        conflict['records'][0]['run']['commit'] = 'c' * 40
        with self.assertRaises(ValueError):
            qm.merge(first, conflict)

    def test_new_commit_fingerprint_stays_in_series_but_profile_change_splits(self):
        first = self.coverage()
        newer = self.coverage(9, run_id='101')
        for record in newer['records']:
            record['run']['commit'] = 'c' * 40
            record['provenance']['sourceFingerprint'] = 'd' * 64
        self.assertEqual(len(qm.summarize(qm.merge(first, newer))), 2)
        for record in newer['records']:
            record['series']['profile'] = 'frontend-coverage-v2'
        self.assertEqual(len(qm.summarize(qm.merge(first, newer))), 4)

    def test_description_edits_do_not_reset_a_stable_profile_history(self):
        first = self.coverage()
        newer = self.coverage(9, run_id='101')
        for record in newer['records']:
            record['series']['scope'] = 'Clarified wording for the same measured source policy'
        summaries = qm.summarize(qm.merge(first, newer))
        self.assertEqual(len(summaries), 2)
        line = next(s for s in summaries if s['series']['metric'] == 'line')
        self.assertEqual(line['runCount'], 2)
        self.assertEqual(line['minimum']['value'], 80)
        self.assertEqual(line['maximum']['value'], 90)

    def test_missing_run_in_last_five_remains_a_gap(self):
        first = self.coverage()
        missing = qm.collect(None, qm.profile('frontend-coverage-v1'), context('101'), status='unavailable', reason='Missing report')
        line = next(s for s in qm.summarize(qm.merge(first, missing)) if s['series']['metric'] == 'line')
        self.assertEqual([r['status'] for r in line['recent']], ['unavailable', 'valid'])
        self.assertEqual(line['latest']['run']['id'], '100')
        self.assertEqual(line['validCount'], 1)

    def test_real_time_order_handles_offsets_and_late_ingestion(self):
        earlier = self.coverage(run_id='999')
        later = self.coverage(run_id='100')
        for record in later['records']:
            record['run']['startedAt'] = '2026-12-10T16:30:00+05:30'
        line = qm.summarize(qm.merge(later, earlier))[0]
        self.assertEqual(line['recent'][0]['run']['id'], '100')

    def test_tampered_history_score_schema_and_link_context_are_rejected(self):
        for mutate in [lambda r: r.update(value=999), lambda r: r.update(schemaVersion=2),
                       lambda r: r['series'].update(repository='javascript:alert(1)'),
                       lambda r: r['provenance'].update(reportSha256='bad')]:
            raw = self.coverage()
            mutate(raw['records'][0])
            with self.assertRaises(ValueError):
                qm.document(raw)

    def test_atomic_history_round_trip_and_empty_history(self):
        path = self.root / 'nested/history.json'
        source = qm.merge(self.coverage())
        qm.write(path, source)
        self.assertEqual(qm.load(path), source)
        self.assertEqual(qm.summarize({'schemaVersion': 1, 'records': []}), [])


if __name__ == '__main__':
    unittest.main()
