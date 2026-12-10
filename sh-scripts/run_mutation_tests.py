#!/usr/bin/env python3
"""Windows mutation launcher helper; Node must be selected by with_node.bat."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import quality_local

ROOT = Path(__file__).resolve().parents[1]


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in {'backend', 'frontend'}:
        sys.exit('Usage: run_mutation_tests.py backend|frontend [Stryker arguments]')
    layer, arguments = sys.argv[1], sys.argv[2:]
    root = ROOT / 'artifacts/mutation' / layer
    root.mkdir(parents=True, exist_ok=True)
    output = Path(tempfile.mkdtemp(prefix='run.', dir=root))
    env = dict(os.environ, MUTATION_INVOCATION_HASH=hashlib.sha256('\0'.join(arguments).encode()).hexdigest())
    if layer == 'backend':
        cwd = ROOT / 'todo-backend/tests/TodoBackend.Tests'
        command = ['dotnet', 'stryker', '--config-file', 'stryker-config.json', '--skip-version-check', '--log-to-file', *arguments, '--output', str(output)]
        print('Native mutation pilot uses Stryker.NET preview MTP; normal dotnet test remains VSTest.', flush=True)
    else:
        cwd = ROOT / 'todo-frontend'
        cli = cwd / 'node_modules/@stryker-mutator/core/bin/stryker.js'
        if not cli.is_file():
            sys.exit('Run npm ci in todo-frontend first.')
        env['MUTATION_REPORT_DIR'] = str(output)
        command = ['node', str(cli), 'run', 'stryker.config.mjs', *arguments]
    result = subprocess.run(command, cwd=cwd, env=env)
    if result.returncode:
        code = result.returncode
    else:
        code = subprocess.run([sys.executable, '-B', str(ROOT / 'sh-scripts/check_mutation_report.py'), str(output), '--require-killed', '--layer', layer], cwd=ROOT, env=env).returncode
    try:
        quality_local.capture_mutation(output, layer, code)
    except (ValueError, KeyError, TypeError, OSError) as error:
        print(f"Local quality capture failed: {error}", file=sys.stderr)
    return code


if __name__ == '__main__':
    try:
        sys.exit(main())
    except OSError as error:
        sys.exit(f'Mutation launcher: {error}')
