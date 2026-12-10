"""Generate explicitly synthetic browser fixtures, never authentic historical records."""
import copy
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'sh-scripts'))
import quality_metrics as metrics
import quality_dashboard as dashboard


def build(destination):
    destination.mkdir(parents=True, exist_ok=True)
    documents = []
    report = destination / 'synthetic-jest.json'
    for i, covered in enumerate([1, 10, 4, 5, 6, 7, 8]):
        report.write_text(json.dumps({'total': {kind: {'covered': covered, 'total': 10} for kind in ['lines', 'branches']}}))
        ctx = {'repository': 'ravs788/todo-solution', 'ref': 'refs/heads/synthetic-ui', 'environment': 'synthetic-ui-only',
               'run': {'id': str(100+i), 'workflow': 'synthetic-ui-only.yml', 'attempt': 1,
                       'startedAt': f'2026-12-{i+1:02d}T10:00:00Z', 'commit': 'a'*40, 'conclusion': 'success'}}
        documents.append(metrics.collect(report, metrics.profile('frontend-coverage-v1'), ctx))
    ctx['run'].update(attempt=2, conclusion='failure')
    documents.append(metrics.collect(None, metrics.profile('frontend-coverage-v1'), ctx, status='unavailable', reason='Synthetic fixture: missing report'))
    history = metrics.merge(*documents)
    (destination / 'history.html').write_text(dashboard.render(history))
    middle = copy.deepcopy(history)
    for record in middle['records']:
        if record['run']['id'] == '103':
            record.update(status='unavailable', reason='Synthetic middle gap', value=None, counts=None)
    (destination / 'middle-gap.html').write_text(dashboard.render(middle))
    poison = copy.deepcopy(history)
    for record in poison['records']:
        record['series']['ref'] = 'refs/heads/</option><img src=x onerror=alert(1)>'
        if record['status'] != 'valid':
            record['reason'] = '</script><script>window.qualityInjected=true</script> @@SCRIPT@@'
    (destination / 'escaping.html').write_text(dashboard.render(poison))
    (destination / 'empty.html').write_text(dashboard.render({'schemaVersion': 1, 'records': []}))
    expired = copy.deepcopy(documents[0])
    for record in expired['records']:
        record['provenance'].update(artifactId='12345', artifactExpiresAt='2020-01-01T00:00:00Z', runtimeVersion='Synthetic runtime only')
    (destination / 'expired.html').write_text(dashboard.render(expired))
    # A separately labelled main series demonstrates default-ref selection, not a second real run.
    main = copy.deepcopy(documents[0])
    for record in main['records']:
        record['series']['ref'] = 'refs/heads/main'
        record['series']['profile'] = 'frontend-coverage-v2'
    (destination / 'default-ref.html').write_text(dashboard.render(metrics.merge(history, main)))
    print(destination.resolve())


if __name__ == '__main__':
    build(ROOT / 'artifacts/quality-dashboard/ui-fixtures')
