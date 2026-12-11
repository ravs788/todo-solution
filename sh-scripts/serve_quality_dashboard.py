#!/usr/bin/env python3
"""Serve live local/CI history on loopback; no uploads, shell commands or Git writes."""
import argparse
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
import subprocess
import time
import threading
from types import ModuleType

import quality_local
import quality_metrics

RENDERER_PATH = Path(__file__).with_name('quality_dashboard.py')


class LiveSnapshot:
    def __init__(self, history, site, local=None, fallback=None):
        self.history = history
        self.fallback = fallback
        self.last_issues = []
        self.site = site
        self.local = local
        self.lock = threading.Lock()
        self.revision = None
        self.issues = []
        self.renderer = None
        self.renderer_digest = None

    def update(self):
        with self.lock:
            source = self.history if self.history.exists() else self.fallback
            documents = [quality_metrics.load(source)] if source and source.exists() else []
            if self.local is not None:
                local, self.issues = quality_local.collect(self.local)
                documents.append(local)
                if self.issues != self.last_issues:
                    for issue in self.issues: print(f'Local report pending/invalid: {issue}', file=sys.stderr)
                    self.last_issues = self.issues[:]
            combined = quality_metrics.merge(*documents)
            renderer_source = RENDERER_PATH.read_bytes()
            renderer_digest = hashlib.sha256(renderer_source).hexdigest()
            renderer = self.renderer
            try:
                if renderer_digest != self.renderer_digest:
                    # Load the fixed repository file into a fresh namespace so a broken edit
                    # cannot change the renderer associated with the last successful snapshot.
                    renderer = ModuleType('quality_dashboard_live')
                    renderer.__file__ = str(RENDERER_PATH)
                    exec(compile(renderer_source, renderer.__file__, 'exec'), vars(renderer))
                assets = renderer.read_assets()
                revision = quality_local.fingerprint({
                    'history': combined, 'assets': assets, 'renderer': renderer_digest,
                })
                if revision == self.revision:
                    return {'revision': self.revision, 'issues': len(self.issues)}
                html = renderer.render(combined, default_ref='*', live=True, assets=assets)
            except Exception as error:
                raise ValueError(f'Dashboard renderer update failed: {error}') from error
            html = html.replace('data-live="true"', 'data-live="true" data-revision="' + revision + '"', 1)
            self.site.mkdir(parents=True, exist_ok=True)
            temporary = self.site / ('.index-' + str(id(self)) + '.tmp')
            temporary.write_text(html, encoding='utf-8')
            temporary.replace(self.site / 'index.html')
            self.renderer = renderer
            self.renderer_digest = renderer_digest
            self.revision = revision
            return {'revision': self.revision, 'issues': len(self.issues)}


class RemoteSync:
    """Bounded read-only refresh while the viewer is open; never --persist."""
    def __init__(self, seconds):
        self.seconds = seconds
        self.next_at = 0
        self.process = None
        self.lock = threading.Lock()

    def tick(self):
        with self.lock:
            now = time.monotonic()
            if self.process and self.process.poll() is None:
                if now > self.next_at:
                    self.process.terminate()
                    print('CI sync timed out; retaining the existing snapshot.', file=sys.stderr)
                return
            if self.process:
                if self.process.returncode:
                    print('CI sync unavailable; retaining saved data. Check gh auth status or run sync_quality_dashboard manually.', file=sys.stderr)
                self.process = None
            if self.seconds and now >= self.next_at:
                self.process = subprocess.Popen([sys.executable, '-B', str(quality_metrics.ROOT / 'sh-scripts/quality_ci.py')],
                    cwd=quality_metrics.ROOT, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self.next_at = now + self.seconds

    def close(self):
        with self.lock:
            if self.process and self.process.poll() is None:
                self.process.terminate()
                try: self.process.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    self.process.kill(); self.process.wait()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8765, help='Loopback port; 0 selects a free port')
    default_history = quality_metrics.ROOT / 'artifacts/quality-dashboard/ci/history.json'
    parser.add_argument('--history', type=Path, default=default_history)
    parser.add_argument('--ci-sync-seconds', type=int, default=300, help='Read-only GitHub refresh interval; 0 disables (default 300 seconds)')
    parser.add_argument('--no-local', action='store_true', help='Watch only the supplied history; omit local run collection')
    args = parser.parse_args()
    if not 0 <= args.port <= 65535: parser.error('Port must be between 0 and 65535')
    if args.ci_sync_seconds and args.ci_sync_seconds < 30: parser.error('CI refresh must be 0 or at least 30 seconds')
    remote = RemoteSync(args.ci_sync_seconds if args.history == default_history else 0)
    site = quality_metrics.ROOT / 'artifacts/quality-dashboard/site' / ('live-' + str(os.getpid()))
    snapshot = LiveSnapshot(args.history, site, None if args.no_local else quality_metrics.ROOT / 'artifacts/quality-dashboard/local',
                            quality_metrics.ROOT / 'artifacts/quality-dashboard/history.json' if args.history == default_history else None)

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *arguments, **kwargs):
            super().__init__(*arguments, directory=str(site), **kwargs)

        def do_GET(self):
            if self.path in {'/revision', '/', '/index.html'}:
                try:
                    remote.tick()
                    state = snapshot.update()
                except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
                    print(f'Local quality update failed; preserving last snapshot: {error}', file=sys.stderr)
                    self.send_error(503, 'History update failed; previous snapshot preserved')
                    return
                if self.path == '/revision':
                    body = json.dumps(state).encode()
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Cache-Control', 'no-store')
                    self.send_header('Content-Length', str(len(body)))
                    self.end_headers(); self.wfile.write(body)
                    return
            super().do_GET()

        def end_headers(self):
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()

    try:
        snapshot.update()
        with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
            print(f'Quality dashboard: http://127.0.0.1:{server.server_port}/', flush=True)
            print('Live report refresh enabled; keep this terminal and dashboard tab open. Ctrl+C stops the viewer.', flush=True)
            try: server.serve_forever()
            except KeyboardInterrupt: print('\nDashboard stopped.')
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
        parser.exit(1, f'Quality dashboard: {error}\nTry --port 0 if the port is already in use.\n')
    finally:
        remote.close()


if __name__ == '__main__':
    if sys.version_info < (3, 10): sys.exit('Python 3.10 or newer is required.')
    main()
