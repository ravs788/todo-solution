#!/usr/bin/env python3
"""Regenerate and serve only the dashboard bundle on loopback until Ctrl+C."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

import quality_dashboard
import quality_metrics


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8765, help='Loopback port; 0 selects a free port')
    default_history = quality_metrics.ROOT / 'artifacts/quality-dashboard/ci/history.json'
    if not default_history.exists():
        default_history = quality_metrics.ROOT / 'artifacts/quality-dashboard/history.json'
    parser.add_argument('--history', type=Path, default=default_history)
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error('Port must be between 0 and 65535')
    try:
        html = quality_dashboard.render(quality_metrics.load(args.history))
        site = quality_metrics.ROOT / 'artifacts/quality-dashboard/site'
        site.mkdir(parents=True, exist_ok=True)
        (site / 'index.html').write_text(html, encoding='utf-8')
        handler = partial(SimpleHTTPRequestHandler, directory=str(site))
        try:
            server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
        except OSError as error:
            parser.exit(1, f'Cannot start dashboard server: {error}\nTry --port 0 to select a free port.\n')
        with server:
            print(f'Quality dashboard: http://127.0.0.1:{server.server_port}/', flush=True)
            print('Press Ctrl+C to stop. Re-run this launcher after importing new results.', flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                print('\nDashboard stopped.')
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
        parser.exit(1, f'Quality dashboard: {error}\nImport metric history first; see quality-dashboard/README.md.\n')


if __name__ == '__main__':
    if sys.version_info < (3, 10):
        sys.exit('Python 3.10 or newer is required.')
    main()
