"""Upload the blog posts and their diagram images to WordPress as drafts.

Usage:
    python3 docs/blog/tools/upload_wordpress.py --check   # verify sign-in only
    python3 docs/blog/tools/upload_wordpress.py           # upload images, create or update drafts

Credentials are read from ~/.config/todo-blog/wordpress.env (never from the repository):
    WP_SITE=trystwithmydestinyblog.wordpress.com
    WP_USER=<WordPress.com username>
    WP_APP_PASSWORD=<application password>

Progress is stored in docs/blog/wordpress/upload-state.json so reruns reuse uploaded
images (re-uploading any whose content hash changed) and update the same posts instead of
creating duplicates. Posts are always
created as drafts; updates keep each post's current status (draft or published).
"""
import hashlib, json, re, sys, urllib.parse, xmlrpc.client
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WP = ROOT / 'wordpress'
STATE = WP / 'upload-state.json'
ENV = Path.home() / '.config' / 'todo-blog' / 'wordpress.env'


def load_env():
    if not ENV.exists():
        sys.exit(f'Missing {ENV}. Create it with WP_SITE, WP_USER and WP_APP_PASSWORD.')
    if ENV.stat().st_mode & 0o077:
        sys.exit(f'{ENV} is readable by other users. Run: chmod 600 {ENV}')
    env = {}
    for line in ENV.read_text().splitlines():
        if '=' in line and not line.lstrip().startswith('#'):
            k, v = line.split('=', 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    for k in ('WP_SITE', 'WP_USER', 'WP_APP_PASSWORD'):
        if not env.get(k):
            sys.exit(f'{k} is missing from {ENV}')
    return env


class Client:
    """WordPress XML-RPC client. WordPress.com accepts application passwords here."""

    def __init__(self, env):
        self.site = env['WP_SITE'].removeprefix('https://').rstrip('/')
        self.user = env['WP_USER']
        self.password = env['WP_APP_PASSWORD']
        self.rpc = xmlrpc.client.ServerProxy(f'https://{self.site}/xmlrpc.php', allow_none=True)
        self.blog = None

    def connect(self):
        try:
            blogs = self.rpc.wp.getUsersBlogs(self.user, self.password)
        except Exception as e:
            sys.exit(f'Sign-in failed: {str(e)[:200]}')
        match = [b for b in blogs if urllib.parse.urlparse(b['url']).netloc == self.site]
        if not match:
            sys.exit(f'Signed in, but {self.site} is not one of this account\'s blogs.')
        if not match[0].get('isAdmin'):
            print('Warning: this account is not an administrator of the blog.')
        self.blog = match[0]['blogid']
        return match[0]

    def call(self, method, *args):
        return getattr(self.rpc.wp, method)(self.blog, self.user, self.password, *args)


def https(url):
    """WordPress returns http media URLs; posts are served over https."""
    return 'https://' + url[len('http://'):] if url.startswith('http://') else url


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def publish(wp, state, posts, read_html, root, save, log=print):
    """Upload changed images and create or update each post.

    state holds {'media': {rel: {id, url, sha256}}, 'posts': {key: {id, link}}} and is passed
    to save() after every change, so an interrupted run never repeats completed work.
    """
    for post in posts:
        key = post['key']
        body = read_html(post['html'])

        def upload(match):
            rel, alt = match.group(1), match.group(2)
            file = root / rel
            known = state['media'].get(rel)
            if not file.exists():
                if not known:
                    raise SystemExit(f'Missing image {rel}: render the diagrams before uploading.')
                log(f'  warning: {rel} is missing locally; keeping the uploaded copy')
                digest = known.get('sha256')
            else:
                digest = sha256(file)
            if not known or known.get('sha256') != digest:
                media = wp.call('uploadFile', {
                    'name': f"todo-blog-part{int(key)}-{file.name}",
                    'type': 'image/png',
                    'bits': xmlrpc.client.Binary(file.read_bytes()),
                })
                state['media'][rel] = {'id': int(media['id']), 'url': https(media['url']), 'sha256': digest}
                save(state)
                if known:
                    log(f"  re-uploaded changed {rel}; old media id {known['id']} is no longer used and can be deleted in the Media Library")
                else:
                    log(f'  uploaded {rel}')
            m = state['media'][rel]
            return f'<img src="{https(m["url"])}" alt="{alt}" class="wp-image-{m["id"]}"/>'

        body = re.sub(r'<img src="(images/[^"]+)" alt="([^"]*)"/>', upload, body)
        content = {'post_type': 'post', 'post_status': 'draft', 'post_title': post['title'], 'post_content': body}
        if key in state['posts']:
            content.pop('post_status')  # never unpublish or republish an existing post
            post_id = state['posts'][key]['id']
            wp.call('editPost', post_id, content)
            action = 'updated'
        else:
            post_id = int(wp.call('newPost', content))
            state['posts'][key] = {'id': post_id}
            save(state)  # record the new post before anything else can fail
            action = 'created'
        saved = wp.call('getPost', post_id, ['post_status', 'link'])
        state['posts'][key] = {'id': post_id, 'link': saved.get('link')}
        save(state)
        log(f"Post {action}: {post['title']} (id {post_id}, status {saved['post_status']})")


def main():
    env = load_env()
    wp = Client(env)
    blog = wp.connect()
    print(f"Signed in to {blog['blogName']} ({blog['url']}) as {wp.user}")
    if '--check' in sys.argv:
        return
    state = json.loads(STATE.read_text()) if STATE.exists() else {'media': {}, 'posts': {}}
    posts = json.loads((WP / 'posts.json').read_text())
    publish(wp, state, posts, lambda name: (WP / name).read_text(), ROOT,
            lambda st: STATE.write_text(json.dumps(st, indent=1) + '\n'))


if __name__ == '__main__':
    main()
