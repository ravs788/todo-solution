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


if __name__ == '__main__':
    unittest.main()
