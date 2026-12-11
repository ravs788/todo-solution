#!/usr/bin/env python3
"""Render validated quality history as one offline HTML dashboard."""
import argparse
import base64
from datetime import datetime, timezone
import hashlib
from html import escape
import json
from pathlib import Path
import re

import quality_metrics as metrics

ASSETS = metrics.ROOT / 'quality-dashboard'
# Sections group similar measurements; rows inside a section separate layers or project sets.
METRIC_GROUPS = {
    'tests': ('Unit and integration tests', 'Pass rates from the native .NET and Jest suites.',
              {'backend': 'Backend · C#', 'frontend': 'Frontend · Jest'}),
    'playwright': ('Playwright', 'End-to-end API and browser projects.',
                   {'primary': 'Primary projects', 'ui-projects': 'Device projects'}),
    'coverage': ('Code coverage', 'Line, branch, statement and function coverage, where reported.',
                 {'backend': 'Backend · C#', 'frontend': 'Frontend · Jest'}),
    'mutation': ('Mutation testing', 'Share of injected faults the tests detect, within the bounded mutation scope.',
                 {'backend': 'Backend · C#', 'frontend': 'Frontend · Jest'}),
}
METRIC_ORDER = {'line': 0, 'branch': 1, 'statement': 2, 'function': 3, 'passRate': 4, 'mutation': 5}
REFERENCE_PROFILES = {'backend-coverage-v1', 'frontend-mutation-v1', 'frontend-mutation-v2'}
R82_PREFERRED_PROFILES = {'backend-coverage-hand-authored-v1', 'frontend-history-mutation-v1'}
PLAYWRIGHT_ORDER = {'api': 0, 'ui': 1, 'ui-mobile': 2, 'ui-tablet': 3, 'ui-desktop': 4}
PLAYWRIGHT_PROJECT_LABELS = {
    'ui': 'UI pass rate',
    'api': 'API pass rate',
    'ui-mobile': 'Mobile',
    'ui-tablet': 'Tablet',
    'ui-desktop': 'Desktop',
}


def esc(value):
    return escape(str(value), quote=True)


def score(record):
    return f"{record['value']:.2f}%" if record else 'Not available'


def date(value):
    return datetime.fromisoformat(metrics.timestamp(value)).strftime('%Y-%m-%d %H:%M:%S UTC')


def run_link(record, label=None):
    series, run = record['series'], record['run']
    if series['repository'].startswith('local/'):
        return f'<span>{esc(label or "Local run " + run["id"][-8:])}</span>'
    url = f"https://github.com/{series['repository']}/actions/runs/{run['id']}/attempts/{run['attempt']}"
    return f'<a href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(label or "#" + run["id"])}</a>'


def trend(recent, index):
    ordered = list(reversed(recent))
    points, lines, previous = [], [], None
    for i, record in enumerate(ordered):
        x = 28 + (i * 280 / (len(ordered) - 1) if len(ordered) > 1 else 140)
        if record['status'] == 'valid':
            y = 90 - record['value'] * .72
            if previous:
                lines.append(f'<line x1="{previous[0]:.2f}" y1="{previous[1]:.2f}" x2="{x:.2f}" y2="{y:.2f}" stroke="currentColor" stroke-width="2"/>')
            points.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4" fill="currentColor"><title>{esc(score(record))} · run {esc(record["run"]["id"])}</title></circle>')
            previous = (x, y)
        else:
            points.append(f'<text x="{x:.2f}" y="57" text-anchor="middle">gap<title>{esc(record["status"])} · {esc(record["reason"])}</title></text>')
            previous = None
    return f'<svg class="trend" viewBox="0 0 330 108" role="img" aria-labelledby="trend-{index}"><title id="trend-{index}">Last {len(ordered)} runs, oldest to newest. Scores range from zero to 100 percent; missing scores are gaps.</title><line class="guide" x1="28" y1="18" x2="310" y2="18"/><line class="guide" x1="28" y1="90" x2="310" y2="90"/><text x="0" y="21">100</text><text x="15" y="94">0</text>{"".join(lines + points)}</svg>'



STALE_DAYS = 8


def source_state(record, now=None):
    """Return (age in days, stale, artifact expired) for a record's source snapshot."""
    now = now or datetime.now(timezone.utc)
    started = datetime.fromisoformat(metrics.timestamp(record['run']['startedAt']))
    days = max(0, (now - started).total_seconds() / 86400)
    expires_at = record['provenance'].get('artifactExpiresAt')
    expired = bool(expires_at) and datetime.fromisoformat(metrics.timestamp(expires_at)) <= now
    return days, days > STALE_DAYS, expired


def source_details(record, now=None):
    now = now or datetime.now(timezone.utc)
    days, stale, expired = source_state(record, now)
    age = f'Source snapshot is stale ({days:.1f} days old)' if stale else f'Source snapshot age: {days:.1f} days'
    text = esc(age) + ' · as of report generation.'
    provenance = record['provenance']
    if provenance.get('artifactExpiresAt'):
        if expired:
            text += '<br>Source artifact expired ' + esc(date(provenance['artifactExpiresAt'])) + '; historical metrics retained.'
        else:
            text += '<br>Source artifact expires ' + esc(date(provenance['artifactExpiresAt'])) + '.'
            if provenance.get('artifactId'):
                url = f"https://github.com/{record['series']['repository']}/actions/runs/{record['run']['id']}/artifacts/{provenance['artifactId']}"
                text += f' <a class="artifact-link" href="{esc(url)}" target="_blank" rel="noopener noreferrer">Raw source artifact</a>'
    else:
        text += '<br>Source artifact retention not recorded for this import.'
    if provenance.get('runtimeVersion'):
        text += '<br>Source runtime: ' + esc(provenance['runtimeVersion'])
    return text



def execution_summary(record, previous=None):
    details = (record['counts'] or {}).get('details')
    if not details:
        return '<p class="subtle">Execution counts unavailable for the latest run.</p>'
    fields = [('Passed', details['passed']), ('Failed', details['failed']), ('Skipped', details['skipped']),
              ('Flaky', details['flaky']), ('Retry attempts', details['retryAttempts']), ('Duration', f"{details['durationMs']/1000:.1f}s")]
    old = (previous['counts'] or {}).get('details', {}) if previous and record['status'] == 'valid' else {}
    keys = ['passed', 'failed', 'skipped', 'flaky', 'retryAttempts', 'durationMs']
    cells = []
    for (label, value), key in zip(fields, keys):
        changed = key in old and details[key] != old[key]
        before = f"{old[key]/1000:.1f}s" if key == 'durationMs' and key in old else old.get(key)
        if key == 'durationMs' and before == value:
            changed = False  # Do not highlight a sub-display-precision duration as identical old/new text.
        note = f'<small class="previous-number">was {esc(before)}</small>' if changed else ''
        cells.append(f'<div><dt>{label}</dt><dd class="{"number-changed" if changed else ""}">{value}{note}</dd></div>')
    content = ''.join(cells)
    extras = ' · '.join(f'{label}: {details[key]}' for key, label in [('expectedFailed', 'Expected failures'), ('timedOut', 'Timed out'), ('interrupted', 'Interrupted'), ('notRun', 'Not run'), ('unexpectedPassed', 'Unexpected passes')] if details[key])
    return '<dl class="execution-summary">' + content + '</dl>' + (f'<p class="subtle">{extras}</p>' if extras else '')


def metric_change(series):
    """Compare compatible authoritative runs, never label a stale score as new."""
    latest, previous = series['latest'], series.get('previous')
    if series['recent'][0]['status'] != 'valid':
        return 'unavailable', 'Latest attempt has no eligible score; earlier score retained.'
    if not latest or not previous:
        return 'baseline', 'New baseline · waiting for a comparable run.'
    delta = latest['value'] - previous['value']
    comparison = f"{score(previous)} → {score(latest)}"
    if delta:
        amount = f"{abs(delta):.2f} pp" if abs(delta) >= .01 else '<0.01 pp'
        direction = 'increased' if delta > 0 else 'decreased'
        return direction, f"{'↑ Increased' if delta > 0 else '↓ Decreased'} · {amount} · {comparison} vs previous valid run"
    def count_signature(record):
        counts = record['counts']
        return {**counts, 'details': {key: value for key, value in counts.get('details', {}).items() if key != 'durationMs'}}
    if count_signature(latest) != count_signature(previous):
        before, after = previous['counts'], latest['counts']
        return 'counts', f"↔ Score unchanged · result counts changed ({before['covered']}/{before['total']} → {after['covered']}/{after['total']}); see counts and history."
    return 'unchanged', '↔ Unchanged · 0.00 pp vs previous valid run.'


def card_title(identity):
    layer, metric = identity['layer'], identity['metric']
    local = identity['repository'].startswith('local/')
    source = 'Local' if local else 'CI'
    if metric != 'passRate':
        if identity['profile'] == 'backend-coverage-hand-authored-v1':
            return f'Hand-authored {metric} coverage · {source}'
        if identity['profile'] == 'backend-coverage-v1':
            return f'Assembly-wide {metric} coverage · {source}'
        if identity['profile'] == 'frontend-history-mutation-v1':
            return f'History mutation score · {source}'
        if identity['profile'] in {'frontend-mutation-v1', 'frontend-mutation-v2'}:
            return f'Completion guard mutation score · {source}'
        measure = 'mutation score' if metric == 'mutation' else f'{metric} coverage'
        return f'{measure.capitalize()} · {source}'

    scope = identity['scope']
    if layer in {'api', 'ui'}:
        project = re.match(r'Playwright ([\w.-]+);', scope) if local else None
        if project:
            label = PLAYWRIGHT_PROJECT_LABELS.get(project[1], project[1])
            return f'{label} · {source}'
        return f'{layer.upper()} pass rate · {source}'
    label = 'Native pass rate' if layer == 'backend' else 'Jest pass rate'
    selection = re.match(r'(?:Native|Jest) selected (\d+) tests\b', scope) if local else None
    if selection:
        count = selection[1]
        label += f" · {count} {'test' if count == '1' else 'tests'}"
    return f'{label} · {source}'


def target_indicator(record):
    if record['series']['profile'] in REFERENCE_PROFILES:
        return '<p class="metric-target">Reference scope</p>'
    threshold = {'line': 80, 'branch': 80, 'statement': 80, 'function': 80, 'mutation': 90}.get(record['series']['metric'])
    if threshold is None:
        return ''
    counts = record['counts']
    if record['status'] != 'valid' or not counts or not counts['total']:
        state, label = 'unavailable', 'No result for latest attempt'
    elif 100 * counts['covered'] > threshold * counts['total']:
        state, label = 'met', 'Target met'
    else:
        state, label = 'unmet', 'Target unmet'
    return f'<p class="metric-target" data-target="{state}">{label} · &gt;{threshold}% for this scope</p>'


def card(series, index):
    identity = series['series']
    latest = series['latest']
    recent = series['recent']
    newest = recent[0]
    execution = identity['metric'] == 'passRate'
    title = card_title(identity)
    attributes = ' '.join(f'data-{key}="{esc(identity[key])}"' for key in ['repository', 'ref', 'layer', 'metric', 'profile', 'environment'])
    status = 'Latest run valid' if newest['status'] == 'valid' else f"Latest run {newest['status']}"
    warning = newest['status'] != 'valid'
    if execution and not warning:
        results = newest['counts']['details']
        warning = bool(results['failed'] or results['flaky'])
        status = f"Latest run: {results['failed']} failed" if results['failed'] else f"Latest run: {results['flaky']} flaky" if results['flaky'] else 'Latest run passed'
    change, delta = metric_change(series)
    latest_text = f"{latest['counts']['covered']} / {latest['counts']['total']} · {date(latest['run']['startedAt'])} · {run_link(latest)}" if latest else 'No eligible score recorded'
    if newest['status'] != 'valid':
        latest_text += f'<br>Latest attempt: {esc(newest["reason"])} · {run_link(newest)}'
    extrema = []
    for key, label in [('minimum', 'Historical minimum'), ('maximum', 'Historical maximum')]:
        record = series[key]
        detail = f"{run_link(record)} · {esc(date(record['run']['startedAt']))}" if record else 'No valid samples'
        extrema.append(f'<div class="stat"><dt>{label}</dt><dd>{score(record)}<small>{detail}</small></dd></div>')
    rows = []
    for record in recent:
        counts = record['counts']
        raw_score = score(record) if record['status'] == 'valid' else '—'
        count_text = f"{counts['covered']}/{counts['total']}" if counts is not None else 'No score'
        if execution and counts:
            results = counts['details']
            count_text += f" executed · {results['passed']} passed · {results['failed']} failed · {results['skipped']} skipped · {results['flaky']} flaky"
        rows.append(f'<tr><td>{run_link(record)}<small>Attempt {record["run"]["attempt"]} · {esc(record["run"]["conclusion"])}</small></td><td>{raw_score}<small>{count_text}</small></td><td>{esc(record["status"])}<small>{esc(record["reason"] or "")}</small></td><td>{esc(date(record["run"]["startedAt"]))}</td></tr>')
    details = f'<p>Profile: {esc(identity["profile"])} · {esc(identity["tool"])} · {esc(identity["suite"])}</p><p>Environment: {esc(identity["environment"])} · {esc(identity["repository"])} · {esc(identity["ref"])}</p>'
    for record in recent:
        tested_commit = 'unknown (adapter report)' if record['run']['commit'] == '0' * 40 else record['run']['commit']
        details += f'<p>{run_link(record)} · tested commit {esc(tested_commit)} · workflow {esc(record["run"]["workflow"])}<br>Provenance: {esc(json.dumps(record["provenance"], sort_keys=True))}'
        if record['counts'] and 'details' in record['counts']:
            details += ('<br>Execution summary: ' if execution else '<br>Mutant statuses: ') + esc(json.dumps(record['counts']['details'], sort_keys=True))
        details += '</p>'
    sources = source_details(latest or newest)
    # Keep age/expiry warnings visible; routine provenance stays in the collapsed details.
    _, stale, expired = source_state(latest or newest)
    alert = ''.join(f'<p class="alert">{text}; see scope and provenance.</p>' for flag, text in
                    [(stale, 'Source snapshot is stale'), (expired, 'Source artifact expired; historical score retained')] if flag)
    return f'''<article class="card" data-change="{change}" {attributes} aria-labelledby="card-{index}">
<div class="card-heading"><h4 id="card-{index}">{esc(title)}</h4><span class="badge {'gap' if warning else ''}">{esc(status)}</span></div>
<p class="subtle card-source">{esc(ref_label(identity['ref']))} · {esc(identity['environment'])}</p>
<p class="score">{score(latest)}</p>{target_indicator(newest)}<p class="delta change-{change}">{esc(delta)}</p>{execution_summary(newest, series.get('previous')) if execution else ''}
{trend(recent, index)}<p class="subtle latest">Latest eligible score · {latest_text}</p>{alert}
<div class="card-more"><details class="details history"><summary>Run history · {len(recent)} of {series['runCount']}</summary><dl class="stats">{''.join(extrema)}</dl>
<div class="table-wrap"><table><caption>Last {len(recent)} of {series['runCount']} runs · newest first</caption><thead><tr><th scope="col">Run</th><th scope="col">Score</th><th scope="col">State</th><th scope="col">Started (UTC)</th></tr></thead><tbody>{''.join(rows)}</tbody></table></div>
<p class="sample subtle">{series['validCount']} eligible samples · History since {esc(date(series['historySince']))}</p></details>
<details class="details"><summary>Scope and provenance</summary><p class="scope subtle">{esc(identity['scope'])}</p><p class="subtle source-details">{sources}</p>{details}</details></div></article>'''


def ref_label(ref):
    if ref.startswith('refs/local/') and ref.endswith('-source-unknown'):
        return 'local run, branch unknown'  # Local adapters that cannot record the tested branch.
    for prefix, label in [('refs/heads/', ''), ('refs/local/', 'local branch '), ('refs/pull/', 'PR ')]:
        if ref.startswith(prefix):
            return label + ref[len(prefix):].removesuffix('/merge')
    return ref


def placement(identity):
    """Return the (section, row) a series belongs to."""
    layer, metric = identity['layer'], identity['metric']
    if layer in {'api', 'ui'}:
        local_ui = layer == 'ui' and identity['repository'].startswith('local/') and not identity['scope'].startswith('Playwright ui;')
        return 'playwright', 'ui-projects' if local_ui else 'primary'
    if metric == 'passRate':
        return 'tests', layer
    return ('mutation' if metric == 'mutation' else 'coverage'), layer


def card_order(identity):
    """Similar cards sit together: metric, then Playwright project, then CI before local."""
    project = re.match(r'Playwright ([\w.-]+);', identity['scope'])
    name = project[1] if project else identity['layer']
    return (METRIC_ORDER.get(identity['metric'], 9), PLAYWRIGHT_ORDER.get(name, 9),
            identity['repository'].startswith('local/'), identity['profile'], identity['ref'], identity['environment'])


def grouped_cards(summaries):
    groups = {key: {row: [] for row in rows} for key, (_, _, rows) in METRIC_GROUPS.items()}
    for index, series in enumerate(summaries):
        group, row = placement(series['series'])
        groups[group].setdefault(row, []).append((card_order(series['series']), index, series))

    sections, links = [], []
    for key, rows in groups.items():
        title, description, row_titles = METRIC_GROUPS[key]
        rendered_rows, count = [], 0
        for row, entries in rows.items():
            if entries:
                count += len(entries)
                cards = ''.join(card(series, index) for _, index, series in sorted(entries, key=lambda e: (e[0], e[1])))
                label = row_titles.get(row, row.title())
                # Short rows share a line on the section grid; the span class caps how many columns a row takes.
                span = min(len(entries), 4)
                rendered_rows.append(f'<div class="metric-row span-{span}"><h3 class="row-title">{esc(label)}</h3><div class="cards">{cards}</div></div>')
        if rendered_rows:
            links.append(f'<a href="#group-{key}">{esc(title)} <span>{count}</span></a>')
            sections.append(f'<section class="metric-group" aria-labelledby="group-{key}">'
                            f'<div class="group-heading"><h2 id="group-{key}">{esc(title)}</h2><p>{esc(description)}</p></div>'
                            f'<div class="group-rows">{"".join(rendered_rows)}</div></section>')
    nav = f'<nav class="jump" aria-label="Dashboard sections">{"".join(links)}</nav>' if links else ''
    return nav + ''.join(sections)


LAYER_NAMES = {'backend': 'Backend', 'frontend': 'Frontend', 'api': 'API', 'ui': 'UI'}
HEADLINES = [
    ('Unit and integration tests', 'passing', lambda s: s['metric'] == 'passRate' and s['layer'] in {'backend', 'frontend'}),
    ('End-to-end tests', 'passing', lambda s: placement(s) == ('playwright', 'primary')),
    ('Line coverage', 'of code lines tested', lambda s: s['metric'] == 'line'),
    ('Mutation score', 'of injected faults caught', lambda s: s['metric'] == 'mutation'),
]


def health(series):
    """Classify a series for the summary: ok, skipped, failing, missing (no recent score) or declined."""
    newest = series['recent'][0]
    if newest['status'] == 'skipped' and series['latest']:
        return 'skipped'  # Deliberately not run (for example a single-layer selection); not a quality problem.
    if newest['status'] != 'valid':
        return 'missing'
    details = (newest['counts'] or {}).get('details') or {}
    if series['series']['metric'] == 'passRate' and (details.get('failed') or details.get('flaky')):
        return 'failing'
    return 'declined' if metric_change(series)[0] == 'decreased' else 'ok'


def headline_sources(summaries, matches):
    """One series per layer/project: prefer CI over local, then the most recent eligible score."""
    def started(s):
        return datetime.fromisoformat(metrics.timestamp(s['latest']['run']['startedAt']))
    chosen = {}
    candidates = [s for s in summaries if s['latest'] and matches(s['series'])]
    for s in sorted(candidates, key=lambda s: (s['series']['repository'].startswith('local/'),
                                                s['series']['profile'] not in R82_PREFERRED_PROFILES,
                                                -started(s).timestamp())):
        chosen.setdefault(measure_key(s['series']), s)
    return [chosen[key] for key in sorted(chosen)]


def measure_key(identity):
    """What a series measures, ignoring where it ran: metric, Playwright project and layer."""
    return card_order(identity)[:2] + (identity['layer'],)


def last_run(series):
    return datetime.fromisoformat(metrics.timestamp(series['recent'][0]['run']['startedAt']))


def overview_scope(summaries, selected_ref=''):
    """CI series from one branch (the selected ref, else main, else the most recently run CI ref), plus the newest
    local series only for measures that branch has no CI series for. Older local selections and other branches
    never affect the summary."""
    ci = [s for s in summaries if not s['series']['repository'].startswith('local/')]
    refs = {s['series']['ref'] for s in ci}
    ref = selected_ref if selected_ref in refs else 'refs/heads/main' if 'refs/heads/main' in refs else None
    if ref is None and ci:
        ref = max(ci, key=last_run)['series']['ref']
    scoped = [s for s in ci if s['series']['ref'] == ref]
    covered = {measure_key(s['series']) for s in scoped}
    fallback = {}
    for s in sorted((s for s in summaries if s['series']['repository'].startswith('local/')), key=last_run, reverse=True):
        key = measure_key(s['series'])
        if key not in covered:
            fallback.setdefault(key, s)
    return ref, scoped + list(fallback.values())


def series_name(series):
    identity = series['series']
    name = f"{card_title(identity)} ({LAYER_NAMES.get(identity['layer'], identity['layer'])})"
    return name + (f", {ref_label(identity['ref'])}" if identity['repository'].startswith('local/') else '')


def overview(summaries, selected_ref=''):
    """Plain-language summary for readers who do not need per-run detail."""
    ci_ref, summaries = overview_scope(summaries, selected_ref)
    if not summaries:
        return ''
    states = [(health(s), s) for s in summaries]
    healthy = sum(state in {'ok', 'skipped'} for state, _ in states)
    problems = {'failing': 'with failing or flaky tests', 'declined': 'with a lower score than the previous run',
                'missing': 'without a result in the latest run', 'skipped': 'not run in the latest run; the previous result is shown'}
    notes = []
    for state, text in problems.items():
        names = [series_name(s) for st, s in states if st == state]
        if names:
            listed = [name + (f' ×{names.count(name)}' if names.count(name) > 1 else '') for name in dict.fromkeys(names)]
            notes.append(f'<li><strong>{len(names)} {"measure" if len(names) == 1 else "measures"} {text}:</strong> {esc("; ".join(listed))}</li>')
    good = healthy == len(states)
    total = len(states)
    verdict = ('The only quality measure is healthy.' if good and total == 1 else f'All {total} quality measures are healthy.' if good
               else f'{healthy} of {total} quality measures are healthy.')
    branch = f'CI results from {ref_label(ci_ref)}' if ci_ref else 'CI results'
    scope_note = (f'Headline figures and the verdict combine backend and frontend, using {branch} where available and otherwise '
                  'the most recent local selection, which may cover only part of a suite. '
                  'Each figure is the latest eligible result; details and history follow below.')
    tiles = []
    for title, unit, matches in HEADLINES:
        sources = headline_sources(summaries, matches)
        if not sources:
            continue
        covered = sum(s['latest']['counts']['covered'] for s in sources)
        total = sum(s['latest']['counts']['total'] for s in sources)
        value = f'{covered / total * 100:.1f}%' if total else 'n/a'
        parts = [f"{LAYER_NAMES.get(s['series']['layer'], s['series']['layer'])} {s['latest']['value']:.1f}%" for s in sources]
        origin = {('local selection' if s['series']['repository'].startswith('local/') else 'CI') for s in sources}
        newest = max(datetime.fromisoformat(metrics.timestamp(s['latest']['run']['startedAt'])) for s in sources)
        when = newest.astimezone(timezone.utc).strftime('%d %b %Y')
        tiles.append(f'<div class="kpi"><dt>{esc(title)}</dt><dd><span class="kpi-value">{value}</span><span class="kpi-unit">{esc(unit)}</span>'
                     f'<span class="kpi-detail">{esc(" · ".join(parts))}</span>'
                     f'<span class="kpi-detail">{covered:,} of {total:,} · {esc(" and ".join(sorted(origin)))} · latest {esc(when)}</span></dd></div>')
    return (f'<section class="overview" aria-labelledby="overview-title"><h2 id="overview-title">At a glance</h2>'
            f'<div class="verdict {"good" if good else "attention"}"><p class="verdict-text">{esc(verdict)}</p>'
            f'{"<ul>" + "".join(notes) + "</ul>" if notes else ""}</div>'
            f'<dl class="kpis">{"".join(tiles)}</dl>'
            f'<p class="subtle">{esc(scope_note)}</p></section>')


def read_assets():
    return {name: (ASSETS / name).read_text(encoding='utf-8')
            for name in ('template.html', 'dashboard.css', 'dashboard.js')}


def render(history, default_ref='refs/heads/main', live=False, *, assets=None):
    summaries = metrics.summarize(metrics.document(history))
    assets = read_assets() if assets is None else assets
    css, js = assets['dashboard.css'], assets['dashboard.js']
    hashes = {kind: base64.b64encode(hashlib.sha256(content.encode()).digest()).decode() for kind, content in [('style', css), ('script', js)]}
    refs = sorted({s['series']['ref'] for s in summaries})
    selected_ref = '' if default_ref == '*' else default_ref if default_ref in refs else (refs[0] if refs else '')
    notice = 'Showing default-branch history initially.' if selected_ref == default_ref else 'No default-branch history imported; showing an available ref. Use filters to compare only compatible series.'
    if live:
        notice = 'Live report refresh enabled. Local selections and CI histories stay separate. Reports refresh automatically; no uploads or Git writes.'
    filters = []
    for key, title in [('repository', 'Repository'), ('ref', 'Branch / PR'), ('layer', 'Layer'), ('metric', 'Metric'), ('profile', 'Scope profile'), ('environment', 'Environment')]:
        options = ['<option value="">All</option>']
        for value in sorted({s['series'][key] for s in summaries}):
            selected = ' selected' if key == 'ref' and value == selected_ref else ''
            label = {'passRate': 'Test pass rate', 'api': 'Playwright API', 'ui': 'Playwright UI'}.get(value, value)
            options.append(f'<option value="{esc(value)}"{selected}>{esc(label)}</option>')
        filters.append(f'<label>{title}<select data-filter="{key}">{"".join(options)}</select></label>')
    replacements = {
        'CSP': ("connect-src 'self'; " if live else '') + f"default-src 'none'; style-src 'sha256-{hashes['style']}'; script-src 'sha256-{hashes['script']}'; base-uri 'none'; form-action 'none'",
        'LIVE': 'true' if live else 'false', 'STYLE': css, 'SCRIPT': js, 'CARDS': grouped_cards(summaries), 'FILTERS': ''.join(filters),
        'OVERVIEW': overview(summaries, selected_ref),
        'SUMMARY': f'{len(summaries)} metric series · {len(history["records"])} retained metric records',
        'REF_NOTICE': esc(notice), 'GENERATED': esc(date(datetime.now(timezone.utc).isoformat()))}
    # One substitution pass prevents record content from being interpreted as another template token.
    template = assets['template.html']
    return re.sub(r'@@([A-Z_]+)@@', lambda match: replacements[match[1]], template)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('history')
    parser.add_argument('--output', default='artifacts/quality-dashboard/index.html')
    parser.add_argument('--default-ref', default='refs/heads/main')
    args = parser.parse_args()
    try:
        output = Path(args.output)
        metrics.require(output.resolve() != Path(args.history).resolve(), 'HTML output must not overwrite input history')
        html = render(metrics.load(args.history), args.default_ref)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(html, encoding='utf-8')
        print(output.resolve())
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
        parser.exit(1, f'Quality dashboard: {error}\n')


if __name__ == '__main__':
    main()
