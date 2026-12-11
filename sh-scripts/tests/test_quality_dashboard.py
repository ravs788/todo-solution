"""Focused regression for the UTC label damaged during initial renderer development."""
import importlib.util
from pathlib import Path
import sys
import unittest
from datetime import datetime, timezone

SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))
SPEC = importlib.util.spec_from_file_location('quality_dashboard', SCRIPTS / 'quality_dashboard.py')
dashboard = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(dashboard)


class DashboardDateTests(unittest.TestCase):
    def test_utc_label_and_timezone_conversion_are_preserved(self):
        for value in ['2026-12-10T10:00:00Z', '2026-12-10T15:30:00+05:30']:
            with self.subTest(value=value):
                self.assertEqual(dashboard.date(value), '2026-12-10 10:00:00 UTC')

    def test_expired_artifact_retains_metrics_and_links_only_to_source_run(self):
        record = {'series': {'repository': 'ravs788/todo-solution'}, 'run': {'id': '123', 'startedAt': '2026-12-01T00:00:00Z'},
                  'provenance': {'artifactId': '456', 'artifactExpiresAt': '2026-12-08T00:00:00Z'}}
        value = dashboard.source_details(record, datetime(2026, 12, 10, tzinfo=timezone.utc))
        self.assertIn('Source artifact expired', value)
        self.assertIn('historical metrics retained', value)
        self.assertIn('stale', value)
        self.assertNotIn('artifact-link', value)

    def test_available_artifact_and_unknown_local_retention_are_distinct(self):
        record = {'series': {'repository': 'ravs788/todo-solution'}, 'run': {'id': '123', 'startedAt': '2026-12-10T00:00:00Z'},
                  'provenance': {'artifactId': '456', 'artifactExpiresAt': '2026-12-17T00:00:00Z'}}
        now = datetime(2026, 12, 10, tzinfo=timezone.utc)
        self.assertIn('/actions/runs/123/artifacts/456', dashboard.source_details(record, now))
        record['provenance'] = {}
        self.assertIn('retention not recorded', dashboard.source_details(record, now))


def series(metric='line', layer='backend', ref='refs/heads/main', local=False, value=80.0, started='2026-12-10T10:00:00Z',
           status='valid', details=None, previous=None, scope='scope', has_latest=True):
    """Minimal summary shaped like quality_metrics.summarize output, for overview tests."""
    repository = 'local/todo-solution' if local else 'ravs788/todo-solution'
    counts = {'covered': int(value), 'total': 100, **({'details': details} if details else {})}
    record = {'status': status, 'value': value if status == 'valid' else None, 'counts': counts if status == 'valid' else None,
              'run': {'id': '1', 'attempt': 1, 'startedAt': started, 'conclusion': 'success'}, 'reason': ''}
    latest = record if status == 'valid' else ({**record, 'status': 'valid', 'value': value, 'counts': counts} if has_latest else None)
    return {'series': {'metric': metric, 'layer': layer, 'ref': ref, 'repository': repository, 'scope': scope,
                       'profile': f'{layer}-{metric}', 'environment': 'local-test' if local else 'ubuntu-24.04'},
            'recent': [record], 'latest': latest, 'previous': previous}


class OverviewTests(unittest.TestCase):
    def test_health_states(self):
        self.assertEqual(dashboard.health(series()), 'ok')
        failing = series(metric='passRate', details={'failed': 1, 'flaky': 0})
        self.assertEqual(dashboard.health(failing), 'failing')
        self.assertEqual(dashboard.health(series(status='skipped')), 'skipped')
        self.assertEqual(dashboard.health(series(status='skipped', has_latest=False)), 'missing',
                         'A skipped series with no earlier score must not claim a previous result')
        self.assertEqual(dashboard.health(series(status='unavailable')), 'missing')
        declined = series(value=70.0, previous={'value': 80.0, 'counts': {'covered': 80, 'total': 100}})
        self.assertEqual(dashboard.health(declined), 'declined')

    def test_headline_prefers_ci_then_newest_parsed_time(self):
        ci_old = series(value=82.0, started='2026-12-01T00:00:00Z')
        local_new = series(value=50.0, local=True, ref='refs/local/main', started='2026-12-11T00:00:00Z')
        chosen = dashboard.headline_sources([local_new, ci_old], lambda s: s['metric'] == 'line')
        self.assertEqual([s['latest']['value'] for s in chosen], [82.0])
        # 01:00+05:30 is 19:30 UTC the previous day, earlier than 22:00Z.
        offset = series(value=60.0, started='2026-12-11T01:00:00+05:30')
        utc = series(value=70.0, started='2026-12-10T22:00:00Z')
        self.assertEqual(dashboard.headline_sources([offset, utc], lambda s: True)[0]['latest']['value'], 70.0)

    def test_overview_scope_uses_one_ci_branch_and_local_only_where_ci_is_missing(self):
        main, feature = series(), series(ref='refs/heads/feature-x', value=40.0, started='2026-12-12T00:00:00Z')
        local_same = series(local=True, ref='refs/local/feature-x')
        ref, scoped = dashboard.overview_scope([main, feature, local_same], selected_ref='')
        self.assertEqual((ref, scoped), ('refs/heads/main', [main]), 'Local runs of a measure CI covers are ignored')
        ref, scoped = dashboard.overview_scope([feature], selected_ref='refs/local/feature-x')
        self.assertEqual((ref, scoped), ('refs/heads/feature-x', [feature]), 'Without main, use the most recent CI ref')
        html = dashboard.overview([main, feature])
        self.assertIn('80.0%', html)
        self.assertNotIn('40.0%', html, 'Another branch must not change the headline figures')

    def test_old_local_selections_do_not_affect_the_verdict(self):
        ci = series(metric='passRate', details={'failed': 0, 'flaky': 0})
        spike = series(metric='passRate', local=True, ref='refs/local/old-spike', started='2025-01-01T00:00:00Z',
                       details={'failed': 3, 'flaky': 0})
        self.assertIn('verdict good', dashboard.overview([ci, spike]))
        old = series(metric='passRate', layer='frontend', local=True, ref='refs/local/a', started='2025-01-01T00:00:00Z',
                     details={'failed': 3, 'flaky': 0}, scope='old')
        new = series(metric='passRate', layer='frontend', local=True, ref='refs/local/b', details={'failed': 0, 'flaky': 0}, scope='new')
        _, scoped = dashboard.overview_scope([ci, old, new])
        self.assertEqual(scoped, [ci, new], 'Only the newest local selection stands in for a measure without CI')
        self.assertIn('local selection', dashboard.overview([ci, old, new]))

    def test_overview_date_uses_newest_instant_and_duplicates_are_counted(self):
        # As text, 23:00Z sorts after 20:00-05:00, but the latter is 01:00 UTC on 11 Dec.
        html = dashboard.overview([series(layer='backend', started='2026-12-10T23:00:00Z'),
                                   series(layer='frontend', started='2026-12-10T20:00:00-05:00')])
        self.assertIn('latest 11 Dec 2026', html)
        # Two CI scope profiles of the same measure on the same branch print the same name.
        failing = [series(metric='passRate', details={'failed': 1, 'flaky': 0}, scope=f's{i}') for i in range(2)]
        self.assertIn('×2', dashboard.overview(failing))

    def test_grouping_places_similar_metrics_together(self):
        self.assertEqual(dashboard.placement(series(metric='passRate')['series']), ('tests', 'backend'))
        self.assertEqual(dashboard.placement(series(metric='branch', layer='frontend')['series']), ('coverage', 'frontend'))
        self.assertEqual(dashboard.placement(series(metric='mutation')['series']), ('mutation', 'backend'))
        device = series(metric='passRate', layer='ui', local=True, scope='Playwright ui-mobile; selected')
        self.assertEqual(dashboard.placement(device['series']), ('playwright', 'ui-projects'))
        ci, local = series()['series'], series(local=True)['series']
        self.assertLess(dashboard.card_order(ci), dashboard.card_order(local), 'CI cards precede local cards')

    def test_verdict_wording_and_escaping(self):
        self.assertIn('The only quality measure is healthy.', dashboard.overview([series()]))
        skipped = dashboard.overview([series(), series(metric='mutation', status='skipped')])
        self.assertIn('All 2 quality measures are healthy.', skipped)
        self.assertIn('not run in the latest run; the previous result is shown', skipped)
        poisoned = dashboard.overview([series(status='unavailable', layer='<img src=x>')])
        self.assertIn('verdict attention', poisoned)
        self.assertNotIn('<img', poisoned)
        self.assertIn('&lt;img src=x&gt;', poisoned)

    def test_ref_labels_are_readable(self):
        self.assertEqual(dashboard.ref_label('refs/heads/main'), 'main')
        self.assertEqual(dashboard.ref_label('refs/local/feature-x'), 'local branch feature-x')
        self.assertEqual(dashboard.ref_label('refs/local/adapter-source-unknown'), 'local run, branch unknown')
        self.assertEqual(dashboard.ref_label('refs/pull/12/merge'), 'PR 12')

    def test_source_state_flags_stale_and_expired_independently(self):
        now = datetime(2026, 12, 10, tzinfo=timezone.utc)
        record = {'run': {'startedAt': '2026-12-06T00:00:00Z'}, 'provenance': {'artifactExpiresAt': '2026-12-09T00:00:00Z'}}
        self.assertEqual(dashboard.source_state(record, now)[1:], (False, True))
        record = {'run': {'startedAt': '2026-11-20T00:00:00Z'}, 'provenance': {'runtimeVersion': 'stale-named runtime'}}
        self.assertEqual(dashboard.source_state(record, now)[1:], (True, False))


if __name__ == '__main__':
    unittest.main()
