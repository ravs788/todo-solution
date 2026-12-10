#!/usr/bin/env python3
"""Reject missing, empty or incomplete mutation output; print counts, not source."""
import argparse
import hashlib
import json
import os
import platform
import subprocess
from datetime import datetime, timezone
from collections import Counter
from pathlib import Path
import sys


def main(directory, require_killed=False, layer=None):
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
    if layer:
        repo = Path(__file__).resolve().parents[1]
        component = repo / ("todo-backend" if layer == "backend" else "todo-frontend")
        def command(*args, cwd=repo):
            return subprocess.check_output(args, cwd=cwd, text=True, stderr=subprocess.PIPE).strip()
        tracked = command("git", "ls-files", "--cached", "--others", "--exclude-standard", "-z", "--",
                          str(component.relative_to(repo)), "sh-scripts/check_mutation_report.py",
                          f"sh-scripts/run_{layer}_mutation_tests.sh", "sh-scripts/with_node.sh",
                          ".nvmrc", "test-data/development-accounts.json")
        fingerprint = hashlib.sha256()
        for name in sorted(set(filter(None, tracked.split("\0")))):
            candidate = repo / name
            if candidate.is_file():
                fingerprint.update(name.encode() + b"\0" + candidate.read_bytes() + b"\0")
        fingerprint.update(os.environ.get("MUTATION_INVOCATION_HASH", "").encode())
        if layer == "backend":
            tool = json.loads((component / ".config/dotnet-tools.json").read_text())["tools"]["dotnet-stryker"]["version"]
            runtime = command("dotnet", "--version", cwd=component)
        else:
            tool = json.loads((component / "package.json").read_text())["devDependencies"]["@stryker-mutator/core"]
            runtime = command("node", "--version") if os.name == "nt" else command("bash", str(repo / "sh-scripts/with_node.sh"), "node", "--version")
        summary = {
            "layer": layer, "commit": command("git", "rev-parse", "HEAD"),
            "workingTreeDirty": bool(command("git", "status", "--porcelain")),
            "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
            "githubRunId": os.environ.get("GITHUB_RUN_ID"),
            "toolVersion": tool, "runtimeVersion": runtime, "pythonVersion": platform.python_version(),
            "invocationHash": os.environ.get("MUTATION_INVOCATION_HASH"),
            "reportedTests": sum(len(value.get("tests", [])) for value in report.get("testFiles", {}).values()) or None,
            "scopeFingerprint": fingerprint.hexdigest(),
            "reportSha256": hashlib.sha256(reports[0].read_bytes()).hexdigest(),
            "report": str(reports[0].relative_to(directory)), "counts": dict(sorted(counts.items())),
            "policy": "Advisory score; runner, report and known-kill integrity checks required"
        }
        Path(directory, "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
        text = f"### {layer.title()} mutation results\n\nCommit: `{summary['commit']}`; tool: `{tool}`; runtime: `{runtime}`.\n\n"
        text += "| Status | Mutants |\n| --- | ---: |\n" + "".join(f"| {status} | {count} |\n" for status, count in sorted(counts.items()))
        text += "\nScores are advisory. HTML/JSON, provenance and logs are in the layer's mutation artifact.\n"
        Path(directory, "summary.md").write_text(text)
        if os.environ.get("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as output:
                output.write(text)
    print("Mutation report:", reports[0])
    print("Mutant counts:", json.dumps(dict(sorted(counts.items()))))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory")
    parser.add_argument("--require-killed", action="store_true")
    parser.add_argument("--layer", choices=["backend", "frontend"])
    args = parser.parse_args()
    try:
        main(args.directory, args.require_killed, args.layer)
    except (ValueError, OSError, TypeError, AttributeError, KeyError, subprocess.CalledProcessError) as error:
        print(f"Mutation report check failed: {error}", file=sys.stderr)
        sys.exit(1)
