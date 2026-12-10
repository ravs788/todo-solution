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


def parse_coverage(path, kind):
    if kind == 'cobertura':
        digest(path)
        data = Path(path).read_bytes().decode('utf-8-sig')
        require('\0' not in data and '<!DOCTYPE' not in data.upper() and '<!ENTITY' not in data.upper(), 'XML must be UTF-8 without DTD/entities')
        root = ET.fromstring(data)
        require(root.tag == 'coverage', 'Expected Cobertura coverage root')
        return {metric: {'covered': int(root.attrib[f'{plural}-covered']), 'total': int(root.attrib[f'{plural}-valid'])}
                for metric, plural in [('line', 'lines'), ('branch', 'branches')]}
    totals = load(path)['total']
    return {metric: {'covered': integer(totals[plural]['covered'], 'covered'), 'total': integer(totals[plural]['total'], 'total')}
            for metric, plural in [('line', 'lines'), ('branch', 'branches')]}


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


def collect(path, selected, ctx, summary_path=None, status='valid', reason=None):
    ctx = context(ctx)
    require(status in STATES, 'Invalid metric status')
    provenance = {}
    if status != 'valid':
        require(path is None and summary_path is None, 'Unavailable records cannot include a report')
        text(reason, 'reason', 500)
        results = {metric: None for metric in (['mutation'] if selected['kind'] == 'mutation' else ['line', 'branch'])}
    else:
        require(path is not None, 'A valid record requires a report')
        provenance['reportSha256'] = digest(path)
        if selected['kind'] == 'mutation':
            require(summary_path is not None, 'Mutation import requires summary.json provenance')
            results, provenance['sourceFingerprint'] = parse_mutation(path, summary_path, ctx, selected)
        else:
            require(summary_path is None, 'Coverage import does not accept mutation provenance')
            results = parse_coverage(path, selected['kind'])
    records = []
    for metric, counts in results.items():
        value = ratio(counts['covered'], counts['total']) if counts is not None else None
        state = 'unavailable' if status == 'valid' and value is None else status
        record = {'schemaVersion': 1, 'series': {key: ctx[key] for key in ['repository', 'ref', 'environment']},
                  'run': ctx['run'], 'status': state, 'reason': ('Zero denominator' if status == 'valid' and value is None else reason),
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
    require(series['layer'] in {'backend', 'frontend'} and series['metric'] in {'line', 'branch', 'mutation'}, 'Invalid metric/layer')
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
            require(series['metric'] == 'mutation' and set(counts['details']) <= MUTANTS, 'Invalid mutation details')
            for value in counts['details'].values():
                integer(value, 'mutant count')
            details = counts['details']
            detected = details.get('Killed', 0) + details.get('Timeout', 0)
            require(counts['covered'] == detected and counts['total'] == detected + details.get('Survived', 0) + details.get('NoCoverage', 0), 'Mutation denominator mismatch')
    if record['status'] == 'valid':
        require(expected is not None and provenance.get('reportSha256') is not None, 'Valid record requires nonempty counts and report digest')
        if series['metric'] == 'mutation':
            require('details' in counts and counts['details'].get('Killed', 0) > 0 and 'sourceFingerprint' in provenance, 'Valid mutation requires details, a known kill and source fingerprint')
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
