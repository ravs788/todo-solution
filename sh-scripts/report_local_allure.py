#!/usr/bin/env python3
"""Build one portable Allure report from retained local test results."""
import argparse
from collections import Counter
from datetime import datetime
from hashlib import sha256
from pathlib import Path
import subprocess
from tempfile import mkdtemp
import webbrowser
import xml.etree.ElementTree as ET

import prepare_allure_report as allure
import quality_metrics as metrics

ROOT = metrics.ROOT
ALLURE = ROOT / 'quality-dashboard/allure'
NATIVE_REPORT_DIRS = (
    'todo-backend/test-results', 'todo-backend/TestResults',
    'todo-backend/tests/TodoBackend.Tests/test-results', 'todo-backend/tests/TodoBackend.Tests/TestResults',
    'test-results', 'TestResults',
)


def native(path):
    document = metrics.read_xml(path)
    started = document.find(f'{allure.TRX}Times')
    metrics.require(started is not None, 'Missing TRX run timestamp')
    return metrics.timestamp(started.get('start')), list(allure.native_report(path)), None


def jest(path):
    root = metrics.read_xml(path)
    suites = root.findall('testsuite')
    cases = root.findall('testsuite/testcase')
    if all(case.get('file') for case in cases):
        return None, list(allure.jest_report(path)), None

    # Older local Jest reporters lacked the file attribute. Keep their identities within this file.
    entries = []
    metrics.require(root.tag == 'testsuites' and not int(root.attrib['errors']), 'Incomplete Jest report')
    for suite_index, suite in enumerate(suites):
        metrics.require(not int(suite.attrib['errors']), 'Jest suite setup failed')
        for case_index, case in enumerate(suite.findall('testcase')):
            markers = [child.tag for child in case if child.tag not in {'system-out', 'system-err'}]
            metrics.require(markers in ([], ['failure'], ['skipped']), 'Unsupported Jest outcome')
            status = 'failed' if markers == ['failure'] else 'skipped' if markers else 'passed'
            name = metrics.text(case.get('name'), 'Jest test name', 4000)
            entries.append(allure.result('Jest', suite.get('name') or 'Legacy Jest',
                                         f'{suite_index}/{case_index}: {name}', name, status))
    metrics.require(len(entries) == int(root.attrib['tests']) and
                    sum(entry['status'] == 'failed' for entry in entries) == int(root.attrib['failures']),
                    'Jest totals disagree with the test cases')
    return None, entries, 'Legacy JUnit has no file attributes. Case identities are file-local.'


def playwright(path):
    report = metrics.load(path)
    entries, outcomes = [], Counter()
    not_executed = 0
    for spec, case in allure.playwright_cases(report):
        attempts = case['results']
        outcomes[case['status']] += 1
        if not attempts and case['expectedStatus'] != 'skipped':
            not_executed += 1
            continue
        entries.extend(allure.playwright_entries(spec, case, 'Playwright', include_project=True))
    stats = report['stats']
    metrics.require(all(outcomes[key] == stats[key] for key in ('expected', 'unexpected', 'flaky', 'skipped')),
                    'Playwright totals disagree with the test cases')
    if report['errors']:
        entries.append(allure.result('Playwright', 'Report setup', 'global-error', 'Playwright setup failed', 'broken'))
    note = f'{not_executed} planned cases had no execution result and were omitted.' if not_executed else None
    return metrics.timestamp(stats['startTime']), entries, note


def collect(results):
    sources = [
        ('C#', sorted({path for directory in NATIVE_REPORT_DIRS for path in (ROOT / directory).rglob('*.trx')}), native),
        ('Jest', sorted((ROOT / 'todo-frontend/test-results').rglob('junit.xml')), jest),
        ('Playwright', sorted((ROOT / 'tests-e2e/test-results').rglob('results.json')), playwright),
    ]
    report = {'scope': 'Retained local test executions', 'runs': [], 'omitted': []}
    seen = set()
    for runner, paths, read in sources:
        for path in paths:
            relative = path.relative_to(ROOT).as_posix()
            try:
                metrics.require(path.resolve().is_relative_to(ROOT.resolve()), 'Report is outside the workspace')
                digest = metrics.digest(path)
                identity = (runner, digest)
                metrics.require(identity not in seen, 'Duplicate copy of an included report')
                started, entries, note = read(path)
                metrics.require(bool(entries), note or 'No test results found')
            except (ValueError, KeyError, TypeError, OSError, ET.ParseError) as error:
                report['omitted'].append({'source': relative, 'reason': str(error)})
                continue

            seen.add(identity)
            date = datetime.fromisoformat(started).astimezone() if started else datetime.fromtimestamp(path.stat().st_mtime).astimezone()
            label = f'{date:%d %b %Y %H:%M:%S %Z} · {relative}'
            counts = Counter(entry['status'] for entry in {entry['testCaseId']: entry for entry in entries}.values())
            for entry in entries:
                key = f"{digest}\0{entry['testCaseId']}"
                entry['testCaseId'] = sha256(key.encode()).hexdigest()
                entry['labels'].append({'name': 'subSuite', 'value': entry['labels'][1]['value']})
                entry['labels'][1]['value'] = label
                metrics.write(results / f"{entry['uuid']}-result.json", entry)
            run = {'runner': runner, 'source': relative, 'startedAt': date.isoformat(), 'sha256': digest,
                   'cases': dict(counts), 'attempts': len(entries)}
            if not started:
                run['timeSource'] = 'file modification time'
            if note:
                run['note'] = note
            report['runs'].append(run)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--open', action=argparse.BooleanOptionalAction, default=False,
                        help='Open the generated HTML in the default browser')
    args = parser.parse_args()
    cli = ALLURE / 'node_modules/allure/cli.js'
    if not cli.is_file():
        parser.error('Install the pinned Allure CLI with npm ci --prefix quality-dashboard/allure --ignore-scripts --no-audit --no-fund')

    parent = ROOT / 'artifacts/allure'
    parent.mkdir(parents=True, exist_ok=True)
    run = Path(mkdtemp(prefix='local-runs.', dir=parent))
    results = run / 'results'
    results.mkdir()
    source = collect(results)
    if not source['runs']:
        metrics.write(run / 'source.json', source)
        parser.exit(1, f'No retained test results could be imported. See {run / "source.json"}\n')
    report = run / 'report'
    subprocess.run(['node', cli, 'generate', results, '--config', ALLURE / 'allurerc.json',
                    '--output', report, '--report-name', 'Todo solution · retained local test runs'], check=True, cwd=ROOT)
    metrics.write(report / 'source.json', source)
    index = report / 'index.html'
    print(f'Included {len(source["runs"])} runs. Omitted {len(source["omitted"])} files.\n{index}')
    if args.open and not webbrowser.open(index.as_uri()):
        print('Open the HTML file above in your browser.')


if __name__ == '__main__':
    main()
