"""Focused tests for the blog publishing tools in docs/blog/tools (issue #81)."""
import copy
import hashlib
import importlib.util
import signal
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[2] / 'docs' / 'blog' / 'tools'


def load(name):
    spec = importlib.util.spec_from_file_location(name, TOOLS / f'{name}.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


build = load('build_wordpress')
upload = load('upload_wordpress')


class Timeout:
    """Fail instead of hanging if conversion stops making progress.

    Uses SIGALRM where available (macOS, Linux, CI). Windows has no SIGALRM, so the guard is
    skipped there and a regression would hang instead of failing.
    """

    def __enter__(self):
        if hasattr(signal, 'SIGALRM'):
            self.previous = signal.signal(signal.SIGALRM, self._fail)
            signal.alarm(5)

    def __exit__(self, *exc):
        if hasattr(signal, 'SIGALRM'):
            signal.alarm(0)
            signal.signal(signal.SIGALRM, self.previous)

    @staticmethod
    def _fail(*_):
        raise AssertionError('conversion did not finish within 5 seconds')


def convert(md):
    diagrams = []
    with Timeout():
        title, body = build.convert(md, '09', diagrams)
    return title, body, diagrams


class ConvertTests(unittest.TestCase):
    def test_non_mermaid_code_fence_becomes_escaped_preformatted_block(self):
        _, body, _ = convert('Run this:\n\n```sh\necho "<b>" && ls\n```\n\nDone.')
        self.assertIn('<pre class="wp-block-code"><code>echo "&lt;b&gt;" &amp;&amp; ls</code></pre>', body)
        self.assertIn('<p>Done.</p>', body)

    def test_deep_headings_and_hash_text_do_not_stall(self):
        _, body, _ = convert('##### Small heading\n\n#hashtag starts this line\n')
        self.assertIn('<h5>Small heading</h5>', body)
        self.assertIn('<p>#hashtag starts this line</p>', body)

    def test_unclosed_code_fence_is_reported(self):
        with self.assertRaisesRegex(build.BuildError, r'post 09: unclosed code block at line 1'):
            convert('```sh\nnever closed')

    def test_diagram_alt_text_comes_from_its_block_and_is_removed_from_the_code(self):
        _, body, diagrams = convert('```mermaid\nflowchart LR\n  A --> B\n%% alt: A "quoted" <step>\n```\n\n*Caption*')
        self.assertEqual(diagrams, [{'post': '09', 'file': 'figure-01.png', 'code': 'flowchart LR\n  A --> B\n'}])
        self.assertIn('alt="A &quot;quoted&quot; &lt;step&gt;"', body)
        self.assertIn('<figcaption>Caption</figcaption>', body)

    def test_screenshot_becomes_a_figure_with_escaped_alt_text_and_caption(self):
        _, body, diagrams = convert('Before.\n![The "new" <list>](images/09/screenshot-task-list.png)\n\n*After the redesign*\n\nAfter.')
        self.assertEqual(diagrams, [])
        self.assertIn('<p>Before.</p>', body)
        self.assertIn('<figure class="wp-block-image size-large"><img src="images/09/screenshot-task-list.png" '
                      'alt="The &quot;new&quot; &lt;list&gt;"/><figcaption>After the redesign</figcaption></figure>', body)
        self.assertIn('<p>After.</p>', body)

    def test_screenshot_without_alt_text_names_the_post_and_line(self):
        with self.assertRaisesRegex(build.BuildError, r'post 09: image at line 3 needs alt text'):
            convert('Text\n\n![ ](images/09/screenshot-a.png)')

    def test_screenshot_outside_the_post_folder_is_rejected(self):
        for src in ('images/08/screenshot-a.png', '../secret.png', 'images/09/figure-01.png',
                    'images/09/screenshot-a.jpg', 'https://example.com/a.png'):
            with self.subTest(src=src), self.assertRaisesRegex(build.BuildError, r'post 09: image at line 1 must be images/09/screenshot-'):
                convert(f'![Alt]({src})')

    def test_diagram_without_alt_text_names_the_post_and_diagram(self):
        with self.assertRaisesRegex(build.BuildError, r'post 09: diagram 1 \(line 3\) needs exactly one'):
            convert('Intro\n\n```mermaid\nflowchart LR\n  A --> B\n```\n')

    def test_indented_alt_comment_is_accepted(self):
        _, body, diagrams = convert('```mermaid\nmindmap\n  root((App))\n  %% alt: Indented alt\n```\n')
        self.assertIn('alt="Indented alt"', body)
        self.assertNotIn('alt:', diagrams[0]['code'])

    def test_title_comes_from_the_first_level_heading(self):
        title, body, _ = convert('# The title\n\nText')
        self.assertEqual(title, 'The title')
        self.assertNotIn('The title', body)


class SeriesLinkTests(unittest.TestCase):
    def test_next_part_link_skips_attributes_headings_captions_and_links(self):
        body = ('<h2>In part 3 we start</h2>\n'
                '<figure><img src="x.png" alt="shown in part 3"/><figcaption>in part 3</figcaption></figure>\n'
                '<p><a href="/elsewhere">in part 3</a> then in part 3, more.</p>')
        out = build.add_series_links(body, 2, {3: 'https://blog.example/p3'})
        self.assertIn('<h2>In part 3 we start</h2>', out)
        self.assertIn('alt="shown in part 3"', out)
        self.assertIn('<figcaption>in part 3</figcaption>', out)
        self.assertIn('<a href="/elsewhere">in part 3</a> then <a href="https://blog.example/p3">in part 3</a>, more.', out)

    def test_next_part_link_skips_code(self):
        body = '<pre class="wp-block-code"><code># see in part 3</code></pre>\n<p>Use <code>in part 3</code> or read in part 3.</p>'
        out = build.add_series_links(body, 2, {3: 'https://blog.example/p3'})
        self.assertIn('<code># see in part 3</code>', out)
        self.assertIn('<code>in part 3</code> or read <a href="https://blog.example/p3">in part 3</a>.', out)

    def test_previously_links_to_the_earlier_part_only_when_it_exists(self):
        body = '<p><em>Previously: earlier work.</em></p>'
        self.assertEqual(build.add_series_links(body, 2, {}), body)
        self.assertIn('<a href="https://blog.example/p1">Previously</a>:', build.add_series_links(body, 2, {1: 'https://blog.example/p1'}))


class BuildOutputTests(unittest.TestCase):
    def test_failed_build_writes_nothing(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        (root / 'posts').mkdir()
        (root / 'posts' / '01-good.md').write_text('# Good\n\nText\n')
        (root / 'posts' / '02-bad.md').write_text('# Bad\n\n```mermaid\nflowchart LR\n```\n')
        out = root / 'wordpress'
        old = (build.POSTS, build.OUT)
        build.POSTS, build.OUT = sorted((root / 'posts').glob('0*.md')), out
        self.addCleanup(lambda: (setattr(build, 'POSTS', old[0]), setattr(build, 'OUT', old[1])))
        with self.assertRaisesRegex(SystemExit, 'Build failed, nothing written: post 02'):
            build.main()
        self.assertEqual(list(out.iterdir()), [])


class FakeWordPress:
    def __init__(self, fail_get_post=False):
        self.calls = []
        self.fail_get_post = fail_get_post
        self.next_id = 500

    def call(self, method, *args):
        self.calls.append((method, args))
        if method == 'uploadFile':
            self.next_id += 1
            return {'id': str(self.next_id), 'url': f'http://files.example/{args[0]["name"]}'}
        if method == 'newPost':
            return '700'
        if method == 'editPost':
            return True
        if method == 'getPost':
            if self.fail_get_post:
                raise ConnectionError('network down')
            return {'post_status': 'draft', 'link': f'https://blog.example/?p={args[0]}'}
        raise AssertionError(method)

    def methods(self):
        return [m for m, _ in self.calls]


class PublishTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / 'images' / '01').mkdir(parents=True)
        self.image = self.root / 'images' / '01' / 'figure-01.png'
        self.image.write_bytes(b'first render')
        self.html = '<p>Hi</p><img src="images/01/figure-01.png" alt="Alt"/>'
        self.posts = [{'key': '01', 'title': 'Part 1', 'html': 'p1.html'}]
        self.saved = []

    def run_publish(self, wp, state):
        upload.publish(wp, state, self.posts, lambda name: self.html, self.root,
                       lambda st: self.saved.append(copy.deepcopy(st)), log=lambda *_: None)
        return state

    def test_new_image_and_post_are_uploaded_with_https_urls(self):
        wp = FakeWordPress()
        state = self.run_publish(wp, {'media': {}, 'posts': {}})
        self.assertEqual(wp.methods(), ['uploadFile', 'newPost', 'getPost'])
        media = state['media']['images/01/figure-01.png']
        self.assertEqual(media, {'id': 501, 'url': 'https://files.example/todo-blog-part1-figure-01.png',
                                 'sha256': hashlib.sha256(b'first render').hexdigest()})
        content = wp.calls[1][1][0]
        self.assertEqual(content['post_status'], 'draft')
        self.assertIn('<img src="https://files.example/todo-blog-part1-figure-01.png" alt="Alt" class="wp-image-501"/>', content['post_content'])
        self.assertEqual(state['posts']['01'], {'id': 700, 'link': 'https://blog.example/?p=700'})

    def test_unchanged_image_is_reused_and_existing_post_keeps_its_status(self):
        state = {'media': {'images/01/figure-01.png': {'id': 42, 'url': 'http://files.example/old.png',
                                                       'sha256': hashlib.sha256(b'first render').hexdigest()}},
                 'posts': {'01': {'id': 95, 'link': 'https://blog.example/part-1'}}}
        wp = FakeWordPress()
        self.run_publish(wp, state)
        self.assertEqual(wp.methods(), ['editPost', 'getPost'])
        post_id, content = wp.calls[0][1]
        self.assertEqual(post_id, 95)
        self.assertNotIn('post_status', content)
        self.assertIn('src="https://files.example/old.png"', content['post_content'])

    def test_changed_image_is_uploaded_again(self):
        state = {'media': {'images/01/figure-01.png': {'id': 42, 'url': 'https://files.example/old.png',
                                                       'sha256': hashlib.sha256(b'first render').hexdigest()}},
                 'posts': {'01': {'id': 95}}}
        self.image.write_bytes(b'second render')
        wp = FakeWordPress()
        self.run_publish(wp, state)
        self.assertEqual(wp.methods(), ['uploadFile', 'editPost', 'getPost'])
        self.assertEqual(state['media']['images/01/figure-01.png']['id'], 501)

    def test_missing_local_copy_of_an_uploaded_image_reuses_it(self):
        state = {'media': {'images/01/figure-01.png': {'id': 42, 'url': 'https://files.example/old.png', 'sha256': 'abc'}},
                 'posts': {'01': {'id': 95}}}
        self.image.unlink()
        wp = FakeWordPress()
        self.run_publish(wp, state)
        self.assertEqual(wp.methods(), ['editPost', 'getPost'])
        self.assertIn('src="https://files.example/old.png"', wp.calls[0][1][1]['post_content'])

    def test_missing_image_that_was_never_uploaded_stops_the_run(self):
        self.image.unlink()
        with self.assertRaisesRegex(SystemExit, 'Missing image images/01/figure-01.png'):
            self.run_publish(FakeWordPress(), {'media': {}, 'posts': {}})

    def test_new_post_id_is_saved_before_a_later_failure(self):
        state = {'media': {}, 'posts': {}}
        with self.assertRaises(ConnectionError):
            self.run_publish(FakeWordPress(fail_get_post=True), state)
        self.assertEqual(state['posts']['01'], {'id': 700})
        self.assertEqual(self.saved[-1]['posts'], {'01': {'id': 700}})
        retry = FakeWordPress()
        self.run_publish(retry, state)
        self.assertEqual(retry.methods(), ['editPost', 'getPost'])


if __name__ == '__main__':
    unittest.main()
