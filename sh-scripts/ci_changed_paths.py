#!/usr/bin/env python3
"""Classify the GitHub event diff before scheduling application tests."""
import re
import subprocess
import sys


def docs_only(base, head):
    if any(not re.fullmatch(r'[0-9a-f]{40}', commit) for commit in (base, head)):
        return False
    try:
        # Compare the checked-out merge tree for a PR, or before/after trees for a push.
        # Treat both sides of a rename independently and read NUL-delimited filenames.
        diff = subprocess.run(
            ['git', 'diff', '--raw', '--no-renames', '--no-ext-diff', '--ignore-submodules=none', '-z', base, head, '--'],
            check=True, capture_output=True, timeout=60,
        ).stdout
    except (OSError, subprocess.CalledProcessError, subprocess.TimeoutExpired):
        return False
    fields = diff.split(b'\0')
    if len(fields) < 3 or len(fields) % 2 != 1 or fields[-1]:
        return False
    for metadata, path in zip(fields[0:-1:2], fields[1:-1:2]):
        modes = metadata.removeprefix(b':').split(b' ')[:2]
        if modes not in ([b'000000', b'100644'], [b'100644', b'000000'], [b'100644', b'100644']):
            return False
        if not path.endswith(b'.md'):
            return False
    return True


if __name__ == '__main__':
    base, head = sys.argv[1:]
    print(f'docs_only={"true" if docs_only(base, head) else "false"}')
