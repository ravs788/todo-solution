"""Convert the blog posts to WordPress-ready HTML and list the diagrams to render.

Usage: python3 docs/blog/tools/build_wordpress.py
Writes docs/blog/wordpress/<post>.html and docs/blog/wordpress/diagrams.json.
Images are expected at docs/blog/images/<post>/figure-NN.png (rendered by render_diagrams.cjs).
Standalone screenshot images use images/<post>/screenshot-<name>.png.

Each Mermaid block must contain one comment line `%% alt: <description>`; it becomes the
image's alt text and is removed from the code sent to the renderer.
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSTS = sorted((ROOT / 'posts').glob('0*.md'))
OUT = ROOT / 'wordpress'

ALT_PREFIX = '%% alt: '
SCREENSHOT_NAME = r'screenshot-[A-Za-z0-9][A-Za-z0-9._-]*\.png'


class BuildError(Exception):
    """A post cannot be converted; the message names the post and the problem."""

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![*\w])\*([^*]+)\*(?!\*)', r'<em>\1</em>', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', t)
    return t


def image_figure(lines, next_line, path, alt):
    while next_line < len(lines) and not lines[next_line].strip():
        next_line += 1
    caption = ''
    if next_line < len(lines) and re.fullmatch(r'\*[^*].*\*', lines[next_line].strip()):
        caption = f'<figcaption>{inline(lines[next_line].strip()[1:-1])}</figcaption>'
        next_line += 1
    return f'<figure class="wp-block-image size-large"><img src="{path}" alt="{html.escape(alt)}"/>{caption}</figure>', next_line


def convert(md, key, diagrams):
    lines = md.split('\n')
    out, i, fig = [], 0, 0
    title = None
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```mermaid'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            if j == len(lines):
                raise BuildError(f'post {key}: unclosed mermaid block at line {i + 1}')
            fig += 1
            name = f'figure-{fig:02d}.png'
            block = lines[i + 1:j]
            alts = [x.strip()[len(ALT_PREFIX):].strip() for x in block if x.strip().startswith(ALT_PREFIX)]
            if len(alts) != 1 or not alts[0]:
                raise BuildError(f'post {key}: diagram {fig} (line {i + 1}) needs exactly one "{ALT_PREFIX}<description>" line')
            code = [x for x in block if not x.strip().startswith(ALT_PREFIX)]
            diagrams.append({'post': key, 'file': name, 'code': '\n'.join(code) + '\n'})
            figure, i = image_figure(lines, j + 1, f'images/{key}/{name}', alts[0])
            out.append(figure)
            continue
        if ln.lstrip().startswith('!['):
            image = re.fullmatch(r'!\[([^\]]*)\]\(([^)]+)\)', ln.strip())
            if not image or not image[1].strip():
                raise BuildError(f'post {key}: screenshot at line {i + 1} needs alt text and a standalone image link')
            path = image[2]
            if not re.fullmatch(rf'images/{re.escape(key)}/{SCREENSHOT_NAME}', path):
                raise BuildError(f'post {key}: screenshot at line {i + 1} must use images/{key}/screenshot-<name>.png')
            figure, i = image_figure(lines, i + 1, path, image[1].strip())
            out.append(figure)
            continue
        if ln.startswith('```'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            if j == len(lines):
                raise BuildError(f'post {key}: unclosed code block at line {i + 1}')
            code = html.escape('\n'.join(lines[i + 1:j]), quote=False)
            out.append(f'<pre class="wp-block-code"><code>{code}</code></pre>')
            i = j + 1
            continue
        if ln.strip() == '---':
            out.append('<hr class="wp-block-separator"/>'); i += 1; continue
        if ln.startswith('# '):
            title = ln[2:].strip(); i += 1; continue
        m = re.match(r'(#{2,6}) (.*)', ln)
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
            while i < len(lines) and lines[i].strip() and (not para or not re.match(r'(#{1,6} |```|\||- |\d+\. |> |---$|\s*!\[)', lines[i])):
                para.append(lines[i].strip()); i += 1
            out.append(f'<p>{inline(" ".join(para))}</p>'); continue
        i += 1
    return title, '\n\n'.join(out) + '\n'

SITE = 'https://trystwithmydestinyblog.wordpress.com'


def post_links():
    """Map part number to the post's link for parts already on WordPress.

    Uses the stored permalink (date and slug) when known, else the ?p=<id> form, which
    WordPress redirects to the current permalink. Re-run the upload after changing a
    published post's slug or date so stored permalinks stay current.
    """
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
        body = link_first_in_text(body, rf'\b([Ii]n part {part + 1})\b', nxt)
    return body


def link_first_in_text(body, pattern, href):
    """Link the first match of pattern in text content: never inside a tag, link, heading, caption or code."""
    parts = re.split(r'(<[^>]+>)', body)
    depth = 0
    for n, part in enumerate(parts):
        if part.startswith('<'):
            tag = re.match(r'</?(\w+)', part)
            if tag and tag.group(1) in ('a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'pre', 'code'):
                depth += -1 if part.startswith('</') else 1
            continue
        if depth == 0 and re.search(pattern, part):
            parts[n] = re.sub(pattern, rf'<a href="{href}">\1</a>', part, count=1)
            return ''.join(parts)
    return body


def main():
    OUT.mkdir(exist_ok=True)
    links = post_links()
    diagrams, index, pages = [], [], {}
    for p in POSTS:  # convert everything first, so a failure leaves the previous build intact
        key = p.name[:2]
        try:
            title, body = convert(p.read_text(), key, diagrams)
        except BuildError as e:
            raise SystemExit(f'Build failed, nothing written: {e}')
        pages[f'{p.stem}.html'] = add_series_links(body, int(key), links)
        index.append({'key': key, 'title': title, 'html': f'{p.stem}.html'})
    for name, body in pages.items():
        (OUT / name).write_text(body)
    (OUT / 'diagrams.json').write_text(json.dumps(diagrams, indent=1))
    (OUT / 'posts.json').write_text(json.dumps(index, indent=1))
    print(f'{len(index)} posts, {len(diagrams)} diagrams')

if __name__ == '__main__':
    main()
