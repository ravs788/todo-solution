#!/usr/bin/env python3
"""Count-only local history. Never uploads reports, executes them or writes Git refs."""
from datetime import datetime, timezone
import hashlib
import json
import platform
from pathlib import Path
import xml.etree.ElementTree as ET

import quality_metrics as metrics


def fingerprint(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def run_context(run):
    return metrics.context({'repository': 'local/todo-solution',
        'ref': 'refs/local/' + run.get('branch', 'adapter-source-unknown'),
        'environment': 'local-' + platform.system().lower() + '-' + platform.machine(),
        'run': {'id': str(int(fingerprint(run['id'])[:24], 16) or 1), 'attempt': 1,
                'workflow': 'local-test-run', 'startedAt': run['startedAt'],
                'commit': run.get('commit', '0' * 40), 'conclusion': run.get('conclusion', 'neutral')}})


def record(run, result, metric, counts, report_hash, reason=None):
    ctx = run_context(run)
    value = metrics.ratio(counts['covered'], counts['total']) if counts else None
    if reason: value = None
    scope = result['scope']
    metrics.text(scope, 'local selection fingerprint')
    series = {k: ctx[k] for k in ['repository', 'ref', 'environment']}
    series.update(layer=result['layer'], metric=metric, suite='selection-' + scope,
                  profile='local-' + result['layer'] + '-' + scope[:16], tool=result['tool'],
                  scope=result['label'] + '; LOCAL selection only; ' + ('working tree modified' if run.get('dirty') else 'source state unknown' if ctx['run']['commit'] == '0' * 40 else 'source captured at run start'))
    return metrics.validate({'schemaVersion': 1, 'series': series, 'run': ctx['run'],
        'status': 'valid' if value is not None else 'unavailable', 'value': value,
        'reason': reason or ('No executed tests/zero denominator' if value is None else None),
        'counts': counts, 'provenance': {'reportSha256': report_hash, **({'sourceFingerprint': result['sourceFingerprint']} if metric == 'mutation' and counts else {})}})


def execution(run, result, report_hash):
    keys = ['passed', 'failed', 'skipped', 'flaky', 'expectedFailed', 'timedOut', 'interrupted', 'unexpectedPassed', 'notRun', 'retryAttempts']
    details = {key: metrics.integer(result.get(key, 0), key) for key in keys}
    details['totalCases'] = sum(details[k] for k in ['passed', 'failed', 'skipped', 'expectedFailed', 'interrupted', 'notRun'])
    details['attempts'] = result.get('attempts', details['totalCases'])
    details['durationMs'] = result['durationMs']
    counts = {'covered': details['passed'], 'total': details['passed'] + details['failed'], 'details': details}
    reason = 'Run incomplete/setup failed; no trustworthy pass rate' if result.get('incomplete') or details['interrupted'] or details['notRun'] else None
    return record(run, result, 'passRate', counts, report_hash, reason)


def event_records(raw):
    metrics.require(raw['schemaVersion'] == 1 and isinstance(raw['results'], list), 'Invalid local event')
    report_hash = fingerprint(raw)
    records = []
    for result in raw['results']:
        records.append(execution(raw['run'], result, report_hash))
        # Coverage belongs to this invocation only; never read an old coverage directory.
        for plural, metric in [('lines', 'line'), ('branches', 'branch')]:
            coverage = (result.get('coverage') or {}).get(plural)
            if coverage is not None:
                coverage_result = {**result, 'scope': fingerprint([result['scope'], result['coverage']['scope']]), 'label': result['label'] + '; coverage of instrumented files returned by this selection'}
                records.append(record(raw['run'], coverage_result, metric,
                    {key: coverage[key] for key in ['covered', 'total']}, report_hash,
                    'Run incomplete; coverage not eligible' if result.get('incomplete') else None))
    return {'schemaVersion': 1, 'records': records}


def trx_records(path):
    metrics.require(path.stat().st_size <= metrics.MAX_BYTES, 'TRX report too large')
    data = path.read_bytes()
    metrics.require(not any(word in data.upper().replace(b'\x00', b'') for word in [b'<!DOCTYPE', b'<!ENTITY']), 'Unsafe TRX declaration')
    root = ET.fromstring(data)
    ns = {'t': 'http://microsoft.com/schemas/VisualStudio/TeamTest/2010'}
    counters = root.find('t:ResultSummary/t:Counters', ns)
    times = root.find('t:Times', ns)
    metrics.require(counters is not None and times is not None and times.get('start') and times.get('finish'), 'Incomplete TRX report')
    c = {k: int(v) for k, v in counters.attrib.items()}
    items = root.findall('t:Results/t:UnitTestResult', ns)
    passed = sum(i.get('outcome') == 'Passed' for i in items)
    failed = sum(i.get('outcome') in {'Failed', 'Error', 'Timeout', 'Aborted'} for i in items)
    skipped = sum(i.get('outcome') == 'NotExecuted' for i in items)
    metrics.require(passed == c.get('passed', 0) and len(items) <= c['total'], 'TRX counts disagree')
    metrics.text(root.get('id'), 'TRX run identity')
    incomplete = len(items) != c['total'] or failed != c.get('failed', 0) + c.get('error', 0) + c.get('timeout', 0) + c.get('aborted', 0)
    errors = root.findall('t:ResultSummary/t:RunInfos/t:RunInfo', ns)
    result = {'layer': 'backend', 'tool': 'vstest-trx', 'label': f'Native selected {c["total"]} tests; adapter source revision unknown',
              'scope': fingerprint(sorted(i.get('testName', '') for i in items)),
              'passed': passed, 'failed': failed, 'skipped': skipped,
              'notRun': max(0, c['total'] - passed - failed - skipped),
              'durationMs': max(0, (datetime.fromisoformat(times.get('finish').replace('Z', '+00:00')) - datetime.fromisoformat(times.get('start').replace('Z', '+00:00'))).total_seconds() * 1000),
              'incomplete': incomplete or any(i.get('outcome') in {'Error', 'Failed'} for i in errors) or (root.find('t:ResultSummary', ns).get('outcome') in {'Aborted', 'Error', 'Failed'} and not failed)}
    run = {'id': root.get('id'), 'startedAt': times.get('start'), 'conclusion': 'failure' if failed or result['incomplete'] else 'success'}
    records = [execution(run, result, hashlib.sha256(data).hexdigest())]
    attachments = root.findall('.//t:UriAttachment/t:A', ns)
    report_root = path.parent.resolve()
    deployment = root.find('t:TestSettings/t:Deployment', ns)
    deployment_root = deployment.get('runDeploymentRoot') if deployment is not None else None
    reports = []
    for attachment in attachments:
        href = attachment.get('href', '')
        if href.endswith('coverage.cobertura.xml'):
            attachment_path = href.replace('\\', '/')
            candidate = (report_root / attachment_path).resolve()
            metrics.require(candidate.is_relative_to(report_root), 'Coverage attachment escapes run directory')
            # VSTest emits collector hrefs relative to the deployment's In directory.
            if deployment_root:
                run_root = (report_root / deployment_root.replace('\\', '/') / 'In').resolve()
                metrics.require(run_root.is_relative_to(report_root), 'Coverage deployment escapes run directory')
                candidate = (run_root / attachment_path).resolve()
                metrics.require(candidate.is_relative_to(run_root), 'Coverage attachment escapes deployment directory')
            reports.append(candidate)
    if len(reports) == 1:
        for metric, counts in metrics.parse_coverage(reports[0], 'cobertura').items():
            records.append(record(run, {**result, 'label': result['label'] + '; attached run coverage'}, metric, counts, metrics.digest(reports[0]), 'Run incomplete' if result['incomplete'] else None))
    elif reports: raise ValueError('Ambiguous attached native coverage')
    return {'schemaVersion': 1, 'records': records}


def retain(document, root):
    metrics.document(document)
    # Immutable files prevent parallel reporters/servers from losing earlier records.
    target = root / 'records' / (fingerprint(document) + '.json')
    if not target.exists(): metrics.write(target, document)


def capture_mutation(directory, layer, exit_code=0, root=None):
    if __import__('os').environ.get('CI'): return
    directory = Path(directory)
    root = root or metrics.ROOT / 'artifacts/quality-dashboard/local'
    summary_path = directory / 'summary.json'
    reason = None
    counts = None
    summary = metrics.load(summary_path) if summary_path.exists() else {}
    run = {'id': 'mutation-' + str(directory.resolve()), 'startedAt': summary.get('generatedAtUtc', datetime.fromtimestamp(directory.stat().st_mtime, timezone.utc).isoformat()),
           'commit': summary.get('commit', '0' * 40), 'dirty': summary.get('workingTreeDirty', True),
           'branch': 'mutation-source-unknown', 'conclusion': 'success' if exit_code == 0 else 'failure'}
    result = {'layer': layer, 'tool': ('stryker-net@' if layer == 'backend' else 'stryker-js@') + summary.get('toolVersion', 'unknown'),
              'scope': fingerprint({'layer': layer, 'invocation': summary.get('invocationHash'), 'config': (metrics.ROOT / ('todo-backend/tests/TodoBackend.Tests/stryker-config.json' if layer == 'backend' else 'todo-frontend/stryker.config.mjs')).read_text()}),
              'label': 'Local bounded mutation invocation; source state recorded at report completion', 'sourceFingerprint': summary.get('scopeFingerprint')}
    report_hash = fingerprint(summary)
    if exit_code or not summary:
        reason = 'Mutation runner/report failed; no valid score'
    else:
        metrics.require(summary['layer'] == layer, 'Local mutation layer mismatch')
        reports = list(directory.rglob('mutation-report.json'))
        metrics.require(len(reports) == 1 and metrics.digest(reports[0]) == summary['reportSha256'], 'Local mutation digest mismatch')
        report = metrics.load(reports[0]); statuses = {}
        for source in report['files'].values():
            for mutant in source['mutants']:
                metrics.require(mutant['status'] in metrics.MUTANTS, 'Incomplete local mutant')
                statuses[mutant['status']] = statuses.get(mutant['status'], 0) + 1
        metrics.require(statuses == summary['counts'] and statuses.get('Killed', 0) > 0, 'Local mutation counts/known-kill mismatch')
        covered = statuses.get('Killed', 0) + statuses.get('Timeout', 0)
        counts = {'covered': covered, 'total': covered + statuses.get('Survived', 0) + statuses.get('NoCoverage', 0), 'details': statuses}
        report_hash = summary['reportSha256']
    retain({'schemaVersion': 1, 'records': [record(run, result, 'mutation', counts, report_hash, reason)]}, root)


def collect(root=None, repository=None):
    repository = repository or metrics.ROOT
    root = root or repository / 'artifacts/quality-dashboard/local'
    issues = []
    for path in sorted((root / 'events').glob('*.json')):
        try: retain(event_records(metrics.load(path)), root)
        except (ValueError, KeyError, TypeError, AttributeError, OSError) as error: issues.append(f'{path.name}: {error}')
    # TRX loggers finish the document at run completion; malformed/in-progress files
    # are retried next poll and never erase a previously valid snapshot.
    candidates = set()
    for parent in [repository / part for part in ['todo-backend/test-results', 'todo-backend/TestResults', 'todo-backend/tests/TodoBackend.Tests/TestResults', 'todo-backend/tests/TodoBackend.Tests/test-results', 'TestResults', 'test-results']]:
        if parent.exists(): candidates.update(parent.rglob('*.trx'))
    for path in sorted(candidates):
        if path.is_symlink(): continue
        try: retain(trx_records(path), root)
        except (ValueError, KeyError, TypeError, AttributeError, OSError, ET.ParseError) as error: issues.append(f'{path.name}: {error}')
    history = metrics.merge(*(metrics.load(p) for p in sorted((root / 'records').glob('*.json'))))
    return history, issues


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mutation-directory', type=Path, required=True)
    parser.add_argument('--layer', choices=['backend', 'frontend'], required=True)
    parser.add_argument('--exit-code', type=int, default=0)
    args = parser.parse_args()
    try: capture_mutation(args.mutation_directory, args.layer, args.exit_code)
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
        print(f'Local quality capture failed: {error}', file=__import__('sys').stderr)
