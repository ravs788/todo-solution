#!/usr/bin/env python3
"""Reject missing, empty or incomplete mutation output; print counts, not source."""
import json
from collections import Counter
from pathlib import Path
import sys


def main(directory, require_killed=False):
    reports = list(Path(directory).rglob("mutation-report.json"))
    if len(reports) != 1:
        raise ValueError(f"Expected one mutation-report.json in {directory}; found {len(reports)}")
    report = json.loads(reports[0].read_text())
    files = report.get("files")
    if not isinstance(files, dict):
        raise ValueError("Mutation report has no files object")
    counts = Counter()
    allowed = {"Killed", "Survived", "Timeout", "NoCoverage", "CompileError", "RuntimeError", "Ignored"}
    for source in files.values():
        mutants = source.get("mutants", [])
        if not isinstance(mutants, list):
            raise ValueError("Mutation report has an invalid mutants collection")
        for mutant in mutants:
            status = mutant.get("status")
            if status not in allowed:
                raise ValueError(f"Incomplete or unknown mutant status: {status!r}")
            counts[status] += 1
    if not sum(counts[key] for key in ["Killed", "Survived", "Timeout", "NoCoverage"]):
        raise ValueError("Mutation run produced no valid, completed mutants")
    if require_killed and not counts["Killed"]:
        raise ValueError("Pilot sanity check failed: no known-detectable mutation was killed")
    print("Mutation report:", reports[0])
    print("Mutant counts:", json.dumps(dict(sorted(counts.items()))))


if __name__ == "__main__":
    try:
        if len(sys.argv) not in (2, 3) or (len(sys.argv) == 3 and sys.argv[2] != "--require-killed"):
            raise ValueError("Usage: check_mutation_report.py <fresh-run-directory> [--require-killed]")
        main(sys.argv[1], len(sys.argv) == 3)
    except (ValueError, OSError, TypeError, AttributeError) as error:
        print(f"Mutation report check failed: {error}", file=sys.stderr)
        sys.exit(1)
