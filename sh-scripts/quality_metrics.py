#!/usr/bin/env python3
"""Validated metric exports and deterministic local history. Python stdlib only."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PROFILES = ROOT / 'quality-dashboard/profiles.json'
MAX_BYTES = 20 * 1024 * 1024
STATES = {'valid', 'invalid', 'unavailable', 'failed', 'cancelled', 'skipped'}
CONCLUSIONS = {'success', 'failure', 'cancelled', 'skipped', 'timed_out', 'neutral', 'action_required'}
MUTANTS = {'Killed', 'Timeout', 'Survived', 'NoCoverage', 'Ignored', 'CompileError', 'RuntimeError'}
EXECUTION_KINDS = {'playwright', 'trx', 'junit'}
FRONTEND_COVERAGE_MEASURES = [('line', 'lines'), ('branch', 'branches'), ('statement', 'statements'), ('function', 'functions')]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text(value, name, maximum=300):
    require(isinstance(value, str) and 0 < len(value) <= maximum and not any(ord(c) < 32 for c in value), f'Invalid {name}')
    return value


def integer(value, name):
    require(type(value) is int and value >= 0, f'Invalid nonnegative integer: {name}')
    return value


def timestamp(value):
    text(value, 'timestamp')
    parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    require(parsed.tzinfo is not None, 'Timestamp must include timezone')
    return parsed.astimezone(timezone.utc).isoformat()


def load(path):
    path = Path(path)
    require(path.is_file() and path.stat().st_size <= MAX_BYTES, f'Missing or oversized input: {path}')
    def unique(pairs):
        result = {}
        for key, value in pairs:
            require(key not in result, f'Duplicate JSON key: {key}')
            result[key] = value
        return result
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique,
                      parse_constant=lambda value: (_ for _ in ()).throw(ValueError(f'Invalid JSON number: {value}')))


def write(path, document):
    """Atomic replacement for one local writer; shared CI serialization is QD03."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', dir=path.parent, encoding='utf-8', delete=False) as output:
        temporary = Path(output.name)
        try:
            json.dump(document, output, indent=2, sort_keys=True, allow_nan=False)
            output.write('\n')
            output.flush()
            os.fsync(output.fileno())
        except BaseException:
            temporary.unlink(missing_ok=True)
            raise
    try:
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def context(raw):
    require(set(raw) == {'repository', 'ref', 'environment', 'run'}, 'Context must contain repository, ref, environment and run')
    require(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+', raw['repository']) is not None and raw['repository'].split('/')[1] not in {'.', '..'}, 'Invalid repository')
    text(raw['ref'], 'ref')
    text(raw['environment'], 'environment')
    run = raw['run']
    require(set(run) == {'id', 'workflow', 'attempt', 'startedAt', 'commit', 'conclusion'}, 'Invalid run context fields')
    text(run['id'], 'run ID', 30)
    require(isinstance(run['id'], str) and re.fullmatch(r'[1-9][0-9]*', run['id']) is not None, 'Invalid run ID')
    require(integer(run['attempt'], 'attempt') > 0, 'Attempt must be positive')
    text(run['workflow'], 'workflow')
    require(isinstance(run['commit'], str) and re.fullmatch(r'[0-9a-f]{40}', run['commit']) is not None, 'Invalid tested commit')
    require(run['conclusion'] in CONCLUSIONS, 'Invalid workflow conclusion')
    return {**raw, 'run': {**run, 'startedAt': timestamp(run['startedAt'])}}


def profile(profile_id):
    document = load(PROFILES)
    require(document['schemaVersion'] == 1, 'Unsupported profile version')
    result = document['profiles'][profile_id]
    return {'id': profile_id, **result}


def digest(path):
    path = Path(path)
    require(path.is_file() and path.stat().st_size <= MAX_BYTES, 'Missing or oversized report')
    return hashlib.sha256(path.read_bytes()).hexdigest()


def ratio(covered, total):
    integer(covered, 'covered')
    integer(total, 'total')
    require(covered <= total, 'Covered count exceeds denominator')
    return 100 * covered / total if total else None


def read_xml(path):
    digest(path)
    data = Path(path).read_bytes().decode('utf-8-sig')
    require('\0' not in data and '<!DOCTYPE' not in data.upper() and '<!ENTITY' not in data.upper(), 'XML must be UTF-8 without DTD/entities')
    return ET.fromstring(data)


def coverage_measures(profile_id):
    return FRONTEND_COVERAGE_MEASURES if profile_id == 'frontend-coverage-v2' else FRONTEND_COVERAGE_MEASURES[:2]


def parse_coverage(path, kind, profile_id=None):
    if kind == 'cobertura':
        root = read_xml(path)
        require(root.tag == 'coverage', 'Expected Cobertura coverage root')
        if profile_id == 'backend-coverage-hand-authored-v1':
            files = [entry.attrib['filename'].replace('\\', '/') for entry in root.findall('.//class')]
            require(files and not any(name.endswith('/OpenApiXmlCommentSupport.generated.cs') or
                                      name == 'OpenApiXmlCommentSupport.generated.cs' for name in files),
                    'Hand-authored coverage must list source files and omit the generated OpenAPI file')
        return {metric: {'covered': int(root.attrib[f'{plural}-covered']), 'total': int(root.attrib[f'{plural}-valid'])}
                for metric, plural in [('line', 'lines'), ('branch', 'branches')]}
    totals = load(path)['total']
    return {metric: {'covered': integer(totals[plural]['covered'], 'covered'), 'total': integer(totals[plural]['total'], 'total')}
            for metric, plural in coverage_measures(profile_id)}


def parse_mutation(path, summary_path, ctx, selected):
    report_hash = digest(path)
    report = load(path)
    summary = load(summary_path)
    require(summary['reportSha256'] == report_hash, 'Mutation report digest does not match provenance')
    require(summary['commit'] == ctx['run']['commit'] and summary['githubRunId'] == ctx['run']['id'], 'Mutation run/commit mismatch')
    require(summary['workingTreeDirty'] is False, 'CI mutation report must describe a clean tree')
    require(summary['layer'] == selected['layer'], 'Mutation layer mismatch')
    require(selected['tool'].endswith('@' + summary['toolVersion']), 'Mutation tool version differs from profile')
    counts = Counter()
    require(isinstance(report['files'], dict), 'Invalid mutation files')
    if 'mutatedFiles' in selected:
        require(set(report['files']) == set(selected['mutatedFiles']), 'Mutation report files differ from the reviewed scope')
    for source in report['files'].values():
        require(isinstance(source['mutants'], list), 'Invalid mutant collection')
        for mutant in source['mutants']:
            require(mutant['status'] in MUTANTS, 'Incomplete/unknown mutation status')
            counts[mutant['status']] += 1
    for value in summary['counts'].values():
        integer(value, 'summary mutant count')
    require(dict(counts) == summary['counts'], 'Mutation counts do not match provenance')
    require(counts['Killed'] > 0, 'Mutation integrity check requires a known kill')
    covered = counts['Killed'] + counts['Timeout']
    total = covered + counts['Survived'] + counts['NoCoverage']
    return {'mutation': {'covered': covered, 'total': total, 'details': dict(counts)}}, summary['scopeFingerprint']



def parse_playwright(path, selected):
    report = load(path)
    require(isinstance(report['errors'], list) and not report['errors'], 'Playwright has global/setup errors; no trustworthy pass rate')
    config = report['config']
    require(selected['tool'] == '@playwright/test@' + config['version'], 'Playwright reporter version differs from profile')
    require(config['metadata']['backend'] == 'csharp' and config.get('shard') is None, 'Unexpected backend or partial sharded report')
    projects = [p for p in config['projects'] if p['name'] == selected['layer']]
    require(len(projects) == 1 and projects[0]['repeatEach'] == 1, 'Unexpected project/repeat selection')
    require(isinstance(report['suites'], list), 'Invalid Playwright suites')
    cases, pending = [], list(report['suites'])
    while pending:
        suite = pending.pop()
        require(isinstance(suite, dict), 'Invalid Playwright suite')
        children, specs = suite.get('suites', []), suite.get('specs', [])
        require(isinstance(children, list) and isinstance(specs, list), 'Invalid nested Playwright collection')
        pending.extend(children)
        for spec in specs:
            text(spec['id'], 'Playwright spec ID')
            require(isinstance(spec['tests'], list), 'Invalid Playwright test collection')
            cases.extend((spec['id'], test) for test in spec['tests'])
        require(len(cases) + len(pending) <= 100000, 'Playwright report is too large')
    details = dict.fromkeys(['passed', 'failed', 'skipped', 'flaky', 'expectedFailed', 'timedOut', 'interrupted', 'unexpectedPassed', 'notRun', 'attempts', 'retryAttempts'], 0)
    outcomes, identities = Counter(), set()
    statuses = {'passed', 'failed', 'timedOut', 'skipped', 'interrupted'}
    for spec_id, test in cases:
        require(test['projectName'] == selected['layer'] and test['projectId'] == selected['layer'], 'Mixed/incorrect Playwright project in report')
        identity = (spec_id, test['projectId'])
        require(identity not in identities, 'Duplicate Playwright case; reports must not be summed')
        identities.add(identity)
        outcome, expected, results = test['status'], test['expectedStatus'], test['results']
        require(outcome in {'expected', 'unexpected', 'flaky', 'skipped'} and expected in statuses and isinstance(results, list), 'Invalid Playwright outcome')
        retries = []
        for result in results:
            require(result['status'] in statuses, 'Incomplete/unknown Playwright attempt status')
            retries.append(integer(result['retry'], 'retry'))
        require(len(set(retries)) == len(retries) and sorted(retries) == list(range(len(retries))), 'Ambiguous/missing retry attempts')
        final = max(results, key=lambda r: r['retry'])['status'] if results else None
        details['attempts'] += len(results)
        details['retryAttempts'] += max(0, len(results) - 1)
        outcomes[outcome] += 1
        # The pinned reporter can call failed-then-skipped cases flaky and all-interrupted cases skipped.
        # Reconcile its outcome, then count the final attempt independently for the displayed execution result.
        ordinary = [r['status'] for r in results if r['status'] not in {'skipped', 'interrupted'}]
        matching = sum(status == expected for status in ordinary)
        mismatching = len(ordinary) - matching
        explicit_skips = sum(r['status'] == 'skipped' and expected == 'skipped' for r in results)
        reported = 'skipped' if not matching and not mismatching else 'expected' if not mismatching else 'unexpected' if not matching and not explicit_skips else 'flaky'
        require(outcome == reported, 'Playwright outcome conflicts with retry history')
        if outcome == 'flaky': details['flaky'] += 1
        if final is None or final == 'skipped':
            details['skipped' if expected == 'skipped' else 'notRun'] += 1
        elif final == 'interrupted':
            details['interrupted'] += 1
        elif final == expected:
            details['passed' if final == 'passed' else 'expectedFailed'] += 1
        else:
            details['failed'] += 1
            if final == 'timedOut': details['timedOut'] += 1
            if final == 'passed': details['unexpectedPassed'] += 1
    stats = report['stats']
    for name in ['expected', 'unexpected', 'flaky', 'skipped']:
        require(integer(stats[name], name) == outcomes[name], 'Playwright stats disagree with per-case outcomes')
    duration = stats['duration']
    require(type(duration) in (int, float) and math.isfinite(duration) and duration >= 0, 'Invalid Playwright duration')
    details.update(totalCases=len(cases), durationMs=duration)
    return {'passRate': {'covered': details['passed'], 'total': details['passed'] + details['failed'], 'details': details}}


def execution_counts(outcomes, duration_ms, not_run=0):
    details = dict.fromkeys(['flaky', 'expectedFailed', 'timedOut', 'interrupted', 'unexpectedPassed', 'retryAttempts'], 0)
    passed, failed, skipped = (outcomes[key] for key in ('passed', 'failed', 'skipped'))
    executed = passed + failed
    details.update(passed=passed, failed=failed, skipped=skipped, notRun=not_run,
                   attempts=executed, totalCases=executed + skipped + not_run, durationMs=duration_ms)
    return {'passRate': {'covered': passed, 'total': executed, 'details': details}}


def parse_trx(path):
    root = read_xml(path)
    ns = '{http://microsoft.com/schemas/VisualStudio/TeamTest/2010}'
    require(root.tag == ns + 'TestRun', 'Expected VSTest TRX root')
    summary = root.find(ns + 'ResultSummary')
    times = root.find(ns + 'Times')
    require(summary is not None and times is not None, 'Incomplete TRX summary')
    counters = summary.find(ns + 'Counters')
    require(counters is not None, 'Missing TRX counters')
    duration = (datetime.fromisoformat(timestamp(times.get('finish'))) -
                datetime.fromisoformat(timestamp(times.get('start')))).total_seconds() * 1000
    cases = root.findall(f'{ns}Results/{ns}UnitTestResult')
    identities = {text(case.get('testId'), 'TRX test identity') for case in cases}
    require(len(identities) == len(cases), 'Duplicate TRX test identity')
    counts = Counter(case.get('outcome') for case in cases)
    outcomes = Counter(passed=counts['Passed'], failed=counts['Failed'], skipped=counts['NotExecuted'])
    total = integer(int(counters.attrib['total']), 'TRX total')
    require(len(cases) <= total and int(counters.attrib['passed']) == outcomes['passed']
            and int(counters.attrib['failed']) == outcomes['failed'], 'TRX counters disagree with outcomes')
    incomplete = total - sum(outcomes.values())
    if (summary.get('outcome') not in {'Completed', 'Failed'} or
            summary.find(f'{ns}RunInfos/{ns}RunInfo') is not None or
            int(counters.attrib['executed']) != outcomes['passed'] + outcomes['failed'] or
            (summary.get('outcome') == 'Failed') != bool(outcomes['failed']) or
            any(int(counters.get(key, '0')) for key in ('error', 'aborted', 'timeout', 'notRunnable'))):
        incomplete = max(1, incomplete)
    return execution_counts(outcomes, duration, incomplete)


def parse_junit(path):
    root = read_xml(path)
    require(root.tag == 'testsuites', 'Expected Jest JUnit root')
    duration = float(root.attrib['time']) * 1000
    if int(root.attrib['errors']):
        return execution_counts(Counter(), duration, not_run=1)
    counts, identities = Counter(), set()
    for suite in root.findall('testsuite'):
        outcomes = Counter()
        if int(suite.attrib['errors']):
            return execution_counts(Counter(), duration, not_run=1)
        for case in suite.findall('testcase'):
            identity = tuple(text(case.get(key), f'JUnit case {key}', 4000) for key in ('file', 'classname', 'name'))
            require(identity not in identities, 'Duplicate JUnit test identity')
            identities.add(identity)
            markers = [child.tag for child in case if child.tag not in {'system-out', 'system-err'}]
            require(markers in ([], ['failure'], ['skipped']), 'Unknown JUnit outcome or retry representation')
            outcome = 'passed' if not markers else 'failed' if markers == ['failure'] else 'skipped'
            outcomes[outcome] += 1
        require(int(suite.attrib['tests']) == sum(outcomes.values()) and
                int(suite.attrib['failures']) == outcomes['failed'] and
                int(suite.attrib['skipped']) == outcomes['skipped'], 'JUnit suite counters disagree with outcomes')
        counts.update(outcomes)
    require(int(root.attrib['tests']) == len(identities) and
            int(root.attrib['failures']) == counts['failed'], 'JUnit totals disagree with suite outcomes')
    return execution_counts(counts, duration)


def collect(path, selected, ctx, summary_path=None, status='valid', reason=None):
    ctx = context(ctx)
    kind = selected['kind']
    execution = kind in EXECUTION_KINDS
    require(status in STATES, 'Invalid metric status')
    provenance = {}
    if status != 'valid':
        require(path is None and summary_path is None, 'Unavailable records cannot include a report')
        text(reason, 'reason', 500)
        results = {metric: None for metric in (['mutation'] if kind == 'mutation' else ['passRate'] if execution
                                              else [metric for metric, _ in coverage_measures(selected['id'])])}
    else:
        require(path is not None, 'A valid record requires a report')
        provenance['reportSha256'] = digest(path)
        if kind == 'mutation':
            require(summary_path is not None, 'Mutation import requires summary.json provenance')
            results, provenance['sourceFingerprint'] = parse_mutation(path, summary_path, ctx, selected)
        else:
            require(summary_path is None, 'Only mutation imports accept mutation provenance')
            if kind == 'playwright':
                results = parse_playwright(path, selected)
            elif kind in {'trx', 'junit'}:
                results = (parse_trx if kind == 'trx' else parse_junit)(path)
            else:
                results = parse_coverage(path, kind, selected['id'])
    records = []
    for metric, counts in results.items():
        value = ratio(counts['covered'], counts['total']) if counts is not None else None
        interrupted = execution and counts is not None and (counts['details']['interrupted'] or counts['details']['notRun'])
        if interrupted: value = None
        state = 'unavailable' if status == 'valid' and value is None else status
        record = {'schemaVersion': 1, 'series': {key: ctx[key] for key in ['repository', 'ref', 'environment']},
                  'run': ctx['run'], 'status': state, 'reason': ('Execution incomplete: setup error, interrupted or unexecuted cases' if interrupted else 'No passed or failed tests; skipped and expected failures are reported separately' if status == 'valid' and value is None and execution else 'Zero denominator' if status == 'valid' and value is None else reason),
                  'counts': counts, 'value': value, 'provenance': provenance.copy()}
        record['series'].update({key: selected[key] for key in ['layer', 'suite', 'tool', 'scope']})
        record['series'].update({'profile': selected['id'], 'metric': metric})
        validate(record)
        records.append(record)
    return {'schemaVersion': 1, 'records': records}


def validate(record):
    require(set(record) == {'schemaVersion', 'series', 'run', 'status', 'reason', 'counts', 'value', 'provenance'}, 'Unexpected metric record fields')
    require(type(record['schemaVersion']) is int and record['schemaVersion'] == 1, 'Unsupported metric schema version')
    series = record['series']
    require(set(series) == {'repository', 'ref', 'environment', 'profile', 'metric', 'layer', 'suite', 'tool', 'scope'}, 'Invalid series fields')
    for key, value in series.items():
        text(value, key, 1000)
    context({**{key: series[key] for key in ['repository', 'ref', 'environment']}, 'run': record['run']})
    require(series['layer'] in {'backend', 'frontend', 'api', 'ui'} and
            series['metric'] in {'line', 'branch', 'statement', 'function', 'mutation', 'passRate'}, 'Invalid metric/layer')
    require(series['metric'] == 'passRate' or series['layer'] in {'backend', 'frontend'}, 'Execution metric/layer mismatch')
    require(series['metric'] not in {'statement', 'function'} or series['layer'] == 'frontend', 'Invalid coverage layer')
    require(record['status'] in STATES, 'Invalid metric status')
    if record['reason'] is not None:
        text(record['reason'], 'reason', 500)
    provenance = record['provenance']
    hashes = {'reportSha256', 'sourceFingerprint', 'policyFingerprint', 'archiveSha256'}
    require(isinstance(provenance, dict) and not (set(provenance) - hashes - {'artifactId', 'artifactExpiresAt', 'runtimeVersion'}), 'Invalid provenance fields')
    for name, value in provenance.items():
        if name in hashes:
            require(isinstance(value, str) and re.fullmatch('[0-9a-f]{64}', value) is not None, 'Invalid provenance hash')
        elif name == 'artifactExpiresAt':
            timestamp(value)
        elif name == 'artifactId':
            require(isinstance(value, str) and re.fullmatch('[1-9][0-9]{0,29}', value) is not None, 'Invalid artifact ID')
        else:
            text(value, 'runtime version')
    counts = record['counts']
    expected = None
    if counts is not None:
        require(set(counts) <= {'covered', 'total', 'details'} and {'covered', 'total'} <= set(counts), 'Invalid metric counts')
        expected = ratio(counts['covered'], counts['total'])
        if 'details' in counts:
            details = counts['details']
            if series['metric'] == 'passRate':
                require(set(details) == {'passed', 'failed', 'skipped', 'flaky', 'expectedFailed', 'timedOut', 'interrupted', 'unexpectedPassed', 'notRun', 'attempts', 'retryAttempts', 'totalCases', 'durationMs'}, 'Invalid execution details')
                for name, value in details.items():
                    if name != 'durationMs': integer(value, name)
                require(type(details['durationMs']) in (int, float) and math.isfinite(details['durationMs']) and details['durationMs'] >= 0, 'Invalid duration')
                require(counts['covered'] == details['passed'] and counts['total'] == details['passed'] + details['failed'], 'Pass-rate denominator mismatch')
                require(details['totalCases'] == details['passed'] + details['failed'] + details['skipped'] + details['expectedFailed'] + details['interrupted'] + details['notRun'], 'Execution case count mismatch')
                require(details['flaky'] <= details['totalCases'] and details['timedOut'] + details['unexpectedPassed'] <= details['failed'], 'Execution subset counts mismatch')
                require(details['attempts'] >= counts['total'] + details['expectedFailed'] and details['flaky'] <= details['retryAttempts'] <= details['attempts'], 'Missing/inconsistent executed attempts')
            else:
                require(series['metric'] == 'mutation' and set(details) <= MUTANTS, 'Invalid mutation details')
                for value in details.values(): integer(value, 'mutant count')
                detected = details.get('Killed', 0) + details.get('Timeout', 0)
                require(counts['covered'] == detected and counts['total'] == detected + details.get('Survived', 0) + details.get('NoCoverage', 0), 'Mutation denominator mismatch')
    if record['status'] == 'valid':
        require(expected is not None and provenance.get('reportSha256') is not None, 'Valid record requires nonempty counts and report digest')
        if series['metric'] == 'mutation':
            require('details' in counts and counts['details'].get('Killed', 0) > 0 and 'sourceFingerprint' in provenance, 'Valid mutation requires details, a known kill and source fingerprint')
        if series['metric'] == 'passRate':
            require('details' in counts and not counts['details']['interrupted'] and not counts['details']['notRun'], 'A valid pass rate requires complete execution counts')
        require(type(record['value']) in (int, float) and math.isfinite(record['value']) and math.isclose(record['value'], expected, abs_tol=1e-9), 'Metric score does not match counts')
    else:
        require(record['value'] is None and record['reason'] is not None, 'Unavailable/invalid metric requires null score and a reason')
    return record


def document(raw):
    require(set(raw) == {'schemaVersion', 'records'} and type(raw['schemaVersion']) is int and raw['schemaVersion'] == 1, 'Unsupported history schema')
    require(isinstance(raw['records'], list) and len(raw['records']) <= 100000, 'Invalid/oversized record list')
    for record in raw['records']:
        validate(record)
    return raw


def key(record):
    return json.dumps({name: value for name, value in record['series'].items() if name != 'scope'}, sort_keys=True, separators=(',', ':'))


def identity(record):
    return (key(record), record['run']['workflow'], record['run']['id'], record['run']['attempt'])


def merge(*documents):
    """Idempotent replay; conflicting immutable attempts fail rather than overwrite."""
    records = {}
    policies = {}
    for raw in documents:
        for record in document(raw)['records']:
            token = identity(record)
            policy = record['provenance'].get('policyFingerprint')
            if policy:
                require(key(record) not in policies or policies[key(record)] == policy, 'Reviewed policy changed within one profile; create a new profile version')
                policies[key(record)] = policy
            require(token not in records or records[token] == record, 'Conflicting records for the same run attempt')
            records[token] = record
    return {'schemaVersion': 1, 'records': sorted(records.values(), key=identity)}


def summarize(raw):
    groups = {}
    for record in merge(raw)['records']:
        groups.setdefault(key(record), {}).setdefault((record['run']['workflow'], record['run']['id']), []).append(record)
    result = []
    for series_key, runs in sorted(groups.items()):
        authoritative = [max(attempts, key=lambda r: r['run']['attempt']) for attempts in runs.values()]
        ordered = sorted(authoritative, key=lambda r: (timestamp(r['run']['startedAt']), r['run']['workflow'], int(r['run']['id'])))
        eligible = [r for r in ordered if r['status'] == 'valid']
        result.append({'series': ordered[-1]['series'], 'recent': list(reversed(ordered[-5:])), 'runCount': len(ordered),
                       'validCount': len(eligible), 'historySince': ordered[0]['run']['startedAt'],
                       'latest': eligible[-1] if eligible else None,
                       'previous': eligible[-2] if len(eligible) >= 2 else None,
                       'delta': eligible[-1]['value'] - eligible[-2]['value'] if len(eligible) >= 2 else None,
                       'minimum': min(eligible, key=lambda r: r['value']) if eligible else None,
                       'maximum': max(eligible, key=lambda r: r['value']) if eligible else None})
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    export = commands.add_parser('collect')
    export.add_argument('--profile', required=True)
    export.add_argument('--context', required=True)
    export.add_argument('--report')
    export.add_argument('--mutation-summary')
    export.add_argument('--status', choices=sorted(STATES), default='valid')
    export.add_argument('--reason')
    export.add_argument('--output', required=True)
    combine = commands.add_parser('merge')
    combine.add_argument('inputs', nargs='+')
    combine.add_argument('--output', required=True)
    summary = commands.add_parser('summary')
    summary.add_argument('history')
    args = parser.parse_args()
    try:
        if args.command == 'collect':
            write(args.output, collect(args.report, profile(args.profile), load(args.context), args.mutation_summary, args.status, args.reason))
        elif args.command == 'merge':
            write(args.output, merge(*(load(name) for name in args.inputs)))
        else:
            print(json.dumps(summarize(document(load(args.history))), indent=2, allow_nan=False))
    except (ValueError, KeyError, TypeError, AttributeError, OSError, ET.ParseError) as error:
        parser.exit(1, f'Quality metrics: {error}\n')


if __name__ == '__main__':
    main()
