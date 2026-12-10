"""Regression checks for mutation-report false-green prevention (stdlib only)."""
import contextlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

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

    def test_provenance_and_ci_summary_match_the_report(self):
        spec = importlib.util.spec_from_file_location("mutation_report", CHECKER)
        checker = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        def output(args, **kwargs):
            if args[:2] == ("git", "ls-files"):
                return "todo-frontend/package.json\0"
            if args[:2] == ("git", "rev-parse"):
                return "a" * 40
            if args[:2] == ("git", "status"):
                return ""
            if args[0] == "bash":
                return "v24.23.0"
            self.fail(f"Unexpected provenance command: {args}")
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "mutation-report.json").write_text(json.dumps(self.report("Killed", "Survived")))
            environment = {"GITHUB_STEP_SUMMARY": str(root / "ci.md"), "GITHUB_RUN_ID": "123", "MUTATION_INVOCATION_HASH": "b" * 64}
            with patch.dict(os.environ, environment), patch.object(checker.subprocess, "check_output", side_effect=output), contextlib.redirect_stdout(io.StringIO()):
                checker.main(directory, require_killed=True, layer="frontend")
            summary = json.loads((root / "summary.json").read_text())
            self.assertEqual(summary["counts"], {"Killed": 1, "Survived": 1})
            self.assertEqual(summary["commit"], "a" * 40)
            self.assertFalse(summary["workingTreeDirty"])
            self.assertEqual(summary["runtimeVersion"], "v24.23.0")
            self.assertEqual(summary["githubRunId"], "123")
            self.assertEqual(len(summary["scopeFingerprint"]), 64)
            self.assertEqual(summary["invocationHash"], "b" * 64)
            self.assertIsNone(summary["reportedTests"])
            self.assertIn("| Killed | 1 |", (root / "ci.md").read_text())


if __name__ == "__main__":
    unittest.main()
