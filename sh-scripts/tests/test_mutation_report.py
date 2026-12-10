"""Regression checks for mutation-report false-green prevention (stdlib only)."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

CHECKER = Path(__file__).resolve().parents[1] / "check_mutation_report.py"


class MutationReportTests(unittest.TestCase):
    def run_check(self, report, require_killed=True, duplicate=False):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            if report is not None:
                (root / "mutation-report.json").write_text(json.dumps(report))
            if duplicate:
                (root / "another").mkdir()
                (root / "another/mutation-report.json").write_text(json.dumps(report))
            args = [sys.executable, str(CHECKER), directory]
            if require_killed:
                args.append("--require-killed")
            return subprocess.run(args, capture_output=True, text=True)

    @staticmethod
    def report(*states):
        return {"files": {"example.js": {"mutants": [{"status": state} for state in states]}}}

    def test_completed_pilot_accepts_survivors_and_prints_counts(self):
        result = self.run_check(self.report("Killed", "Survived", "Ignored"))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('"Killed": 1', result.stdout)
        self.assertIn('"Survived": 1', result.stdout)

    def test_missing_report_fails(self):
        self.assertNotEqual(self.run_check(None).returncode, 0)

    def test_empty_selection_fails(self):
        self.assertNotEqual(self.run_check({"files": {}}).returncode, 0)

    def test_pending_or_unknown_states_fail(self):
        for state in ["Pending", "UnexpectedState"]:
            with self.subTest(state=state):
                self.assertNotEqual(self.run_check(self.report("Killed", state)).returncode, 0)

    def test_invalid_mutants_alone_cannot_pass(self):
        self.assertNotEqual(self.run_check(self.report("CompileError", "RuntimeError", "Ignored")).returncode, 0)

    def test_timeout_alone_cannot_satisfy_pilot_canary(self):
        self.assertNotEqual(self.run_check(self.report("Timeout")).returncode, 0)

    def test_missing_canary_kill_fails(self):
        result = self.run_check(self.report("Survived"))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("no known-detectable mutation", result.stderr)

    def test_generic_report_mode_can_describe_only_survivors(self):
        self.assertEqual(self.run_check(self.report("Survived"), require_killed=False).returncode, 0)

    def test_ambiguous_multiple_reports_fail(self):
        self.assertNotEqual(self.run_check(self.report("Killed"), duplicate=True).returncode, 0)


if __name__ == "__main__":
    unittest.main()
