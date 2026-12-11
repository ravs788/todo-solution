#!/usr/bin/env python3
"""Run the full local test sequence through the repository's existing launchers."""
import argparse
import os
from pathlib import Path
import shlex
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]


def launcher(name, *arguments):
    if os.name == 'nt':
        return ['cmd.exe', '/d', '/c', f'bat-scripts\\{name}.bat', *arguments]
    return ['bash', f'sh-scripts/{name}.sh', *arguments]


def stages():
    return [
        ('C# tests and coverage', launcher('run_csharp_tests', '--configuration', 'Release',
                                          '--collect:XPlat Code Coverage', '--settings', 'coverage.runsettings')),
        ('Jest tests and coverage', launcher('run_frontend_tests', '--coverage')),
        ('Python tooling tests', [sys.executable, '-B', '-m', 'unittest', 'discover',
                                  '-s', 'sh-scripts/tests', '-p', 'test_*.py']),
        ('Playwright preflight unit tests', launcher('with_node', 'node', '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
                                                    '--test', 'tests-e2e/seeded-backend-check.test.ts')),
        ('Playwright API and UI projects', launcher('run_playwright_tests', 'csharp', '--headed')),
        ('Backend mutation tests', launcher('run_backend_mutation_tests')),
        ('Frontend mutation tests', launcher('run_frontend_mutation_tests')),
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry-run', action='store_true', help='Show the commands without executing them')
    args = parser.parse_args()
    if sys.version_info < (3, 10):
        parser.exit(2, 'The full test run requires Python 3.10 or newer.\n')
    commands = stages()
    print('Playwright expects the frontend and seeded backend to be running.', flush=True)
    if args.dry_run:
        format_command = subprocess.list2cmdline if os.name == 'nt' else shlex.join
        for name, command in commands:
            print(f'{name}\n  {format_command(command)}')
        return 0

    results = []
    for index, (name, command) in enumerate(commands, start=1):
        print(f'\n[{index}/{len(commands)}] {name}', flush=True)
        try:
            code = subprocess.run(command, cwd=ROOT).returncode
        except OSError as error:
            print(f'Could not start {name}: {error}', file=sys.stderr, flush=True)
            code = 2
        if code < 0:
            code = 128 - code
        results.append((name, code))
        if code in {130, 143}:
            break

    print('\nTest summary')
    for name, code in results:
        print(f'  {"PASS" if code == 0 else f"FAIL ({code})"}  {name}')
    for name, _ in commands[len(results):]:
        print(f'  NOT RUN  {name}')
    return next((code for _, code in results if code), 0)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
