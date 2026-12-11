"""Convert the blog posts to WordPress-ready HTML and list the diagrams to render.

Usage: python3 docs/blog/tools/build_wordpress.py
Writes docs/blog/wordpress/<post>.html and docs/blog/wordpress/diagrams.json.
Images are expected at docs/blog/images/<post>/figure-NN.png (rendered by render_diagrams.cjs).
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSTS = sorted((ROOT / 'posts').glob('0*.md'))
OUT = ROOT / 'wordpress'

ALT = {
    '01': [
        'Architecture of the first version: the browser runs the React app with an auth context, calls a Spring Boot API through a JWT security filter, REST controllers and Spring Data JPA, backed by SQL Server. A Playwright test drives the browser.',
        'Bar chart of commits in the first days: day 1 had 2, day 3 had 16, day 7 had 3, day 8 had 10 and day 9 had 3.',
        'Windows batch scripts and macOS or Linux shell scripts both run the same tasks: run backend, run frontend, run backend tests, run frontend tests, run all tests.',
        'Data model: a user with id, username, hashed password, role and status owns many Todos, each with id, title, completed flag, start date and owner username.',
        'Sequence: the user signs in, the API checks the password hash and returns a signed JWT; later the app requests Todos with the token and the API returns only that user\'s Todos.',
        'Backend start-up: the default profile uses an installed SQL Server; the in-memory profile starts empty with nothing to install and is used for tests, CI and demos.',
        'Evolution of the AI rules: two rules, then project instructions, then six reviews before every push, then a review log, then issue-first implementation.',
        'Timeline of the first week: day 1 the app and first test; day 3 scripts, cleanup, deployment templates and CI; day 7 multiple users; day 8 in-memory database and frontend tests; day 9 docs and macOS and Linux scripts.',
    ],
    '02': [
        'Mind map of features: accounts (registration, admin approval, paginated user lists), tasks (tags, priorities and dates, drag-and-drop order, undo and redo), reminders (service worker, web push, in-app toasts), look and feel (dark mode, mobile layout).',
        'Account states: registering creates a pending account that cannot sign in; an admin approval makes it active, and status is checked on every protected request.',
        'Tag suggestions: as the user types, the tag input asks the API for matching tags and shows the chosen tag as a removable chip.',
        'Theme: components refer to named colours, and the active light or dark theme supplies the values behind those names.',
        'Reminder sequence: the browser creates a push subscription and registers it with the API; every 30 seconds the scheduler finds due reminders, sends a push message, the service worker shows a notification, and the reminder is marked sent.',
        'Undo and redo design: keyboard shortcuts call a history manager that stores command objects; delete, create, update and toggle commands each provide execute and undo.',
        'Undo and redo stacks: after a delete the command is on the undo stack; undo moves it to the redo stack and restores the task; redo moves it back and deletes the task again.',
        'Reorder sequence: the user drags a task, the list updates immediately and sends the full order to the API, which saves every position in one transaction; on failure the list returns to the previous order.',
        'Data model after the feature phase: a user owns Todos and registers push subscriptions; Todos have activity type, dates, priority, position and reminder fields, and many-to-many tags.',
    ],
    '03': [
        'CI pipeline: pull requests run the smoke suite and merges to main run everything, both through one reusable workflow with three stages: prepare, unit tests, and end-to-end tests.',
        'Bar chart of commits per day while adding end-to-end tests to CI: 5, then 18, then 20.',
        'Pie chart: of 39 commits on the end-to-end branch, 28 edited the reusable workflow and 11 changed other files.',
        'Folder change: end-to-end tests moved from the repository root into a self-contained tests-e2e package with its own configuration, test folders, test data and reports.',
        'Readiness sequence: the CI job starts the backend and frontend, waits until both respond, then runs Playwright against them.',
        'Test data evolution: local data that already existed, then a SQL seed script, then accounts created at backend start-up, and finally tests that create their own data.',
        'What each pipeline runs: pull requests run unit and integration tests then smoke-tagged Playwright tests; merges to main run unit and integration tests then every Playwright test.',
        'Two loops: what happened was fail, try a plausible fix, push, wait, repeat; what works better is read the first error, reproduce locally, change one thing, and push once.',
    ],
}

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![*\w])\*([^*]+)\*(?!\*)', r'<em>\1</em>', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', t)
    return t

def convert(md, key, diagrams):
    lines = md.split('\n')
    out, i, fig = [], 0, 0
    title = None
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```mermaid'):
            j = i + 1
            while not lines[j].startswith('```'):
                j += 1
            fig += 1
            name = f'figure-{fig:02d}.png'
            diagrams.append({'post': key, 'file': name, 'code': '\n'.join(lines[i + 1:j]) + '\n'})
            i = j + 1
            while i < len(lines) and not lines[i].strip():
                i += 1
            cap = ''
            if i < len(lines) and re.fullmatch(r'\*[^*].*\*', lines[i].strip()):
                cap = f'<figcaption>{inline(lines[i].strip()[1:-1])}</figcaption>'
                i += 1
            alt = html.escape(ALT[key][fig - 1])
            out.append(f'<figure class="wp-block-image size-large"><img src="images/{key}/{name}" alt="{alt}"/>{cap}</figure>')
            continue
        if ln.strip() == '---':
            out.append('<hr class="wp-block-separator"/>'); i += 1; continue
        if ln.startswith('# '):
            title = ln[2:].strip(); i += 1; continue
        m = re.match(r'(#{2,4}) (.*)', ln)
        if m:
            n = len(m.group(1)); out.append(f'<h{n}>{inline(m.group(2))}</h{n}>'); i += 1; continue
        if ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            head, body = rows[0], rows[2:]
            t = '<figure class="wp-block-table"><table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in head) + '</tr></thead><tbody>'
            t += ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body)
            out.append(t + '</tbody></table></figure>'); continue
        if re.match(r'(- |\d+\. )', ln):
            tag = 'ul' if ln.startswith('- ') else 'ol'
            items = []
            while i < len(lines) and re.match(r'(- |\d+\. )', lines[i]):
                items.append(re.sub(r'^(- |\d+\. )', '', lines[i])); i += 1
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + f'</{tag}>'); continue
        if ln.startswith('> '):
            out.append(f'<blockquote class="wp-block-quote"><p>{inline(ln[2:])}</p></blockquote>'); i += 1; continue
        if ln.strip():
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r'(#|```|\||- |\d+\. |> )', lines[i]):
                para.append(lines[i].strip()); i += 1
            out.append(f'<p>{inline(" ".join(para))}</p>'); continue
        i += 1
    for k, n in ((key, fig),):
        assert n == len(ALT[k]), f'{k}: {n} diagrams but {len(ALT[k])} alt texts'
    return title, '\n\n'.join(out) + '\n'

SITE = 'https://trystwithmydestinyblog.wordpress.com'


def post_links():
    """Map part number to a stable ?p= link for parts that already exist on WordPress."""
    state = OUT / 'upload-state.json'
    if not state.exists():
        return {}
    posts = json.loads(state.read_text())['posts']
    return {int(k): v.get('link') or f"{SITE}/?p={v['id']}" for k, v in posts.items()}


def add_series_links(body, part, links):
    prev = links.get(part - 1)
    if prev:
        body = body.replace('<p><em>Previously:', f'<p><em><a href="{prev}">Previously</a>:', 1)
    nxt = links.get(part + 1)
    if nxt:
        body = re.sub(rf'\b([Ii]n part {part + 1})\b', rf'<a href="{nxt}">\1</a>', body, count=1)
    return body


def main():
    OUT.mkdir(exist_ok=True)
    links = post_links()
    diagrams, index = [], []
    for p in POSTS:
        key = p.name[:2]
        title, body = convert(p.read_text(), key, diagrams)
        body = add_series_links(body, int(key), links)
        (OUT / f'{p.stem}.html').write_text(body)
        index.append({'key': key, 'title': title, 'html': f'{p.stem}.html'})
    (OUT / 'diagrams.json').write_text(json.dumps(diagrams, indent=1))
    (OUT / 'posts.json').write_text(json.dumps(index, indent=1))
    print(f'{len(index)} posts, {len(diagrams)} diagrams')

main()
