#!/usr/bin/env python3
"""Check that every Bash launcher has exactly one documented batch counterpart."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]


def main():
    document = json.loads((ROOT / 'sh-scripts/script-map.json').read_text())
    if document['schemaVersion'] != 1:
        raise ValueError('Unsupported script map version')
    entries = document['entries']
    shell = [entry['shell'] for entry in entries]
    batch = [entry['batch'] for entry in entries]
    if len(set(shell)) != len(shell) or len(set(batch)) != len(batch):
        raise ValueError('Duplicate launcher mapping')
    actual_shell = {path.relative_to(ROOT).as_posix() for path in (ROOT / 'sh-scripts').glob('*.sh')}
    actual_batch = {path.relative_to(ROOT).as_posix() for path in (ROOT / 'bat-scripts').glob('*.bat')}
    if set(shell) != actual_shell or set(batch) != actual_batch:
        raise ValueError(f'Launcher inventory differs from mapping: shell={sorted(set(shell) ^ actual_shell)}, batch={sorted(set(batch) ^ actual_batch)}')
    for entry in entries:
        if Path(entry['shell']).stem != Path(entry['batch']).stem:
            raise ValueError(f'Launcher names differ: {entry}')
    print(f'Verified {len(entries)} Bash/batch launcher pairs.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError) as error:
        sys.exit(f'Script mapping: {error}')
