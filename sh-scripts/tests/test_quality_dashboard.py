"""Focused regression for the UTC label damaged during initial renderer development."""
import importlib.util
from pathlib import Path
import sys
import unittest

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


if __name__ == '__main__':
    unittest.main()
