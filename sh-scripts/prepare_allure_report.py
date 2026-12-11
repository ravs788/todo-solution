#!/usr/bin/env python3
"""Prepare one Allure execution report from a regression run's four artifacts."""
import argparse
from collections import Counter
from datetime import datetime
from hashlib import sha256
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from uuid import uuid4
import xml.etree.ElementTree as ET
import zipfile

import quality_ci as ci
import quality_metrics as metrics

TRX = '{http://microsoft.com/schemas/VisualStudio/TeamTest/2010}'


def milliseconds(seconds):
    value = float(seconds) * 1000
    metrics.require(0 <= value <= 2**53, 'Invalid duration')
    return round(value)


def result(layer, suite, key, name, status, start=None, elapsed=0, note=None):
    identity = sha256(f'{layer}\0{key}'.encode()).hexdigest()
    entry = {'uuid': str(uuid4()), 'testCaseId': identity, 'name': name,
             'fullName': f'{layer}: {key}', 'status': status, 'stage': 'finished',
             'labels': [{'name': 'parentSuite', 'value': layer}, {'name': 'suite', 'value': suite}]}
    if start is not None:
        entry.update(start=start, stop=start + elapsed)
    if note:
        entry['statusDetails'] = {'message': note}
    return entry


def require_complete(counts):
    details = counts['passRate']['details']
    metrics.require(details['totalCases'] > 0 and not details['interrupted'] and not details['notRun'],
                    'Incomplete execution or setup failure')


def native_report(path):
    require_complete(metrics.parse_trx(path))
    root = metrics.read_xml(path)
    statuses = {'Passed': 'passed', 'Failed': 'failed', 'NotExecuted': 'skipped'}
    tests = {item.attrib['id']: item.find(TRX + 'TestMethod')
             for item in root.findall(f'{TRX}TestDefinitions/{TRX}UnitTest')}
    for case in root.findall(f'{TRX}Results/{TRX}UnitTestResult'):
        test_id = case.attrib['testId']
        method = tests.get(test_id)
        suite = method.get('className', 'Native tests') if method is not None else 'Native tests'
        name = metrics.text(case.get('testName'), 'TRX test name', 4000)
        start = datetime.fromisoformat(metrics.timestamp(case.attrib['startTime'])) if case.get('startTime') else None
        stop = datetime.fromisoformat(metrics.timestamp(case.attrib['endTime'])) if case.get('endTime') else start
        elapsed = milliseconds((stop - start).total_seconds()) if start else 0
        yield result('C#', suite, f'{suite}.{name} ({test_id})', name, statuses[case.attrib['outcome']],
                     round(start.timestamp() * 1000) if start else None, elapsed)


def jest_report(path):
    require_complete(metrics.parse_junit(path))
    root = metrics.read_xml(path)
    for case in root.findall('testsuite/testcase'):
        file, class_name, name = (case.attrib[key] for key in ('file', 'classname', 'name'))
        status = 'failed' if case.find('failure') is not None else 'skipped' if case.find('skipped') is not None else 'passed'
        yield result('Jest', file, f'{file}: {class_name}: {name}', name, status)


def playwright_cases(report):
    pending = list(report['suites'])
    while pending:
        suite = pending.pop()
        pending.extend(suite.get('suites', []))
        for spec in suite.get('specs', []):
            for case in spec['tests']:
                yield spec, case


def playwright_entries(spec, case, layer, include_project=False):
    name = metrics.text(spec.get('title'), 'Playwright title', 4000)
    file = metrics.text(spec.get('file'), 'Playwright source file', 4000)
    key = spec['id']
    if include_project:
        project = metrics.text(case.get('projectName'), 'Playwright project')
        file = f'{project} · {file}'
        key = f'{project}/{key}'
    attempts = sorted(case['results'], key=lambda attempt: attempt['retry'])
    if not attempts and case['expectedStatus'] == 'skipped':
        yield result(layer, file, key, name, 'skipped')
    previous_stop = 0
    for attempt in attempts:
        outcome, expected = attempt['status'], case['expectedStatus']
        status = ('skipped' if outcome == 'skipped' or expected == outcome == 'failed'
                  else 'passed' if outcome == expected == 'passed'
                  else 'broken' if outcome == 'interrupted' else 'failed')
        note = 'Expected failure' if expected == outcome == 'failed' else None
        start = round(datetime.fromisoformat(metrics.timestamp(attempt['startTime'])).timestamp() * 1000)
        start = max(start, previous_stop + 1)
        elapsed = milliseconds(attempt['duration'] / 1000)
        previous_stop = start + elapsed
        yield result(layer, file, key, name, status, start, elapsed, note)


def playwright_report(path, project):
    selected = metrics.profile(f'playwright-{project}-regression-v1')
    require_complete(metrics.parse_playwright(path, selected))
    for spec, case in playwright_cases(metrics.load(path)):
        yield from playwright_entries(spec, case, f'Playwright {project.upper()}')


def unique_file(artifacts, directory, pattern):
    files = sorted((artifacts / directory).rglob(pattern))
    return files[0] if len(files) == 1 else None


def prepare(artifacts, output, run_id, run_attempt, provenance=None):
    metrics.require(re.fullmatch(r'[1-9][0-9]*', run_id) is not None, 'Invalid GitHub run ID')
    metrics.require(run_attempt > 0, 'Invalid GitHub run attempt')
    metrics.require(artifacts.is_dir(), 'Missing source artifacts directory')
    output.mkdir(parents=True, exist_ok=False)
    inputs = [
        ('C#', unique_file(artifacts, 'csharp-test-results', '*.trx'), native_report),
        ('Jest', unique_file(artifacts, 'frontend-test-results', 'junit.xml'), jest_report),
        ('Playwright API', unique_file(artifacts, 'csharp-preview-results-api', 'results.json'), lambda p: playwright_report(p, 'api')),
        ('Playwright UI', unique_file(artifacts, 'csharp-preview-results-ui', 'results.json'), lambda p: playwright_report(p, 'ui')),
    ]
    source = {'runId': run_id, 'runAttempt': run_attempt, 'layers': {}, **(provenance or {})}
    for layer, path, reader in inputs:
        try:
            metrics.require(path is not None and path.is_file() and path.resolve().is_relative_to(artifacts.resolve()), 'Missing or ambiguous source file')
            entries = list(reader(path))
            counts = Counter(entry['status'] for entry in {entry['testCaseId']: entry for entry in entries}.values())
            source['layers'][layer] = {'status': 'complete', 'cases': dict(counts), 'attempts': len(entries),
                                       'source': str(path.relative_to(artifacts)), 'sha256': metrics.digest(path)}
        except (ValueError, KeyError, TypeError, OSError, ET.ParseError):
            message = 'The source report was missing, ambiguous or incomplete. Inspect the source Actions job.'
            entries = [result(layer, 'Report import', 'incomplete-source', 'Execution results unavailable', 'broken', note=message)]
            source['layers'][layer] = {'status': 'unavailable', 'reason': message}
        for entry in entries:
            metrics.write(output / f"{entry['uuid']}-result.json", entry)
    metrics.write(output.parent / f'{output.name}-source.json', source)
    return source


def download_run(repository_name, run_id, output, *, run_attempt=None, skip_docs_only=False):
    api = ci.GitHub(repository_name)
    repository = api.request('')
    run, workflow = ci.verify_run(api, run_id, repository, require_completed=run_attempt is None)
    metrics.require(workflow == 'merge-tests.yml', 'Expected Merge Regression Suite')
    attempt = metrics.integer(run['run_attempt'] if run_attempt is None else run_attempt, 'run attempt')
    metrics.require(attempt > 0, 'Invalid run attempt')
    attempt_run = api.request(f'/actions/runs/{run_id}/attempts/{attempt}')
    metrics.require(attempt_run['head_sha'] == run['head_sha'] and attempt_run['run_attempt'] == attempt,
                    'Run attempt metadata mismatch')
    metrics.require(attempt_run['status'] == 'completed' and attempt_run['conclusion'] in metrics.CONCLUSIONS,
                    'Source attempt is incomplete or has an unsupported conclusion')
    started = metrics.timestamp(attempt_run['run_started_at'])
    finished = metrics.timestamp(attempt_run['updated_at'])
    jobs = api.pages(f'/actions/runs/{run_id}/attempts/{attempt}/jobs', 'jobs')
    inputs = {
        'csharp-test-results': ('results.trx', 'backend-tests'),
        'frontend-test-results': ('junit.xml', 'frontend-build'),
        'csharp-preview-results-api': ('results.json', 'Acceptance (api)'),
        'csharp-preview-results-ui': ('results.json', 'Acceptance (ui)'),
    }
    skipped = {job['name'].split(' / ')[-1] for job in jobs if job['conclusion'] == 'skipped'}
    # The three test jobs share a docs-only guard. GitHub can skip acceptance before expanding its matrix.
    if ci.documentation_only_run(jobs) or (attempt_run['conclusion'] == 'success' and
                                         {'backend-tests', 'frontend-build'} <= skipped):
        if skip_docs_only:
            return attempt, None
        raise ValueError('The source run was documentation only')
    artifacts = api.pages(f'/actions/runs/{run_id}/artifacts', 'artifacts')
    artifact_ids = {}
    for name, (file, job) in inputs.items():
        if not any(j['name'].split(' / ')[-1] == job and j['conclusion'] in {'success', 'failure'} for j in jobs):
            continue
        matches = [a for a in artifacts if a['name'] == name and not a['expired']
                   and started <= metrics.timestamp(a['created_at']) <= finished]
        if len(matches) != 1:
            continue
        artifact = matches[0]
        source = artifact['workflow_run']
        metrics.require(source['id'] == run['id'] and source['repository_id'] == repository['id']
                        and source['head_repository_id'] == repository['id'] and source['head_sha'] == run['head_sha'],
                        'Artifact origin mismatch')
        metrics.require(artifact['size_in_bytes'] <= ci.LIMIT, 'Source archive exceeds size limit')
        raw = api.request(f'/actions/artifacts/{artifact["id"]}/zip', raw=True)
        if artifact.get('digest'):
            metrics.require(artifact['digest'] == 'sha256:' + sha256(raw).hexdigest(), 'Artifact archive digest mismatch')
        try:
            with ci.read_zip(raw) as archive:
                report = ci.trx_member(archive) if file.endswith('.trx') else ci.member(archive, file)
        except (ValueError, KeyError, OSError, zipfile.BadZipFile):
            continue
        target = output / name / file
        target.parent.mkdir()
        target.write_bytes(report)
        artifact_ids[name] = str(artifact['id'])
    return attempt, {'repository': api.repository, 'commit': run['head_sha'],
                     'runConclusion': attempt_run['conclusion'], 'artifactIds': artifact_ids,
                     'runUrl': f'https://github.com/{api.repository}/actions/runs/{run_id}/attempts/{attempt}'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    origin = parser.add_mutually_exclusive_group(required=True)
    origin.add_argument('--artifacts', type=Path)
    origin.add_argument('--repository')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--run-id', required=True)
    parser.add_argument('--run-attempt', type=int)
    parser.add_argument('--skip-docs-only', action='store_true', help='Exit successfully without generating a report for a docs-only GitHub run')
    args = parser.parse_args()
    if args.repository:
        with TemporaryDirectory() as directory:
            artifacts = Path(directory)
            attempt, provenance = download_run(args.repository, args.run_id, artifacts,
                                               run_attempt=args.run_attempt, skip_docs_only=args.skip_docs_only)
            if provenance is None:
                print('The source run was documentation only. No Allure report generated.')
                return
            report = prepare(artifacts, args.output, args.run_id, attempt, provenance)
    else:
        if args.skip_docs_only:
            parser.error('--skip-docs-only requires --repository')
        if args.run_attempt is None:
            parser.error('--run-attempt is required when reading local artifacts')
        report = prepare(args.artifacts, args.output, args.run_id, args.run_attempt)
    for layer, info in report['layers'].items():
        print(f"{layer}: {info['status']}, {info.get('cases', {})}, {info.get('attempts', 0)} attempts")


if __name__ == '__main__':
    main()
