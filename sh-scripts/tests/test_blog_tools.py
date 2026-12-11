"""Focused tests for the blog publishing tools in docs/blog/tools (issue #81)."""
import importlib.util
import signal
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[2] / 'docs' / 'blog' / 'tools'


def load(name):
    spec = importlib.util.spec_from_file_location(name, TOOLS / f'{name}.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


build = load('build_wordpress')


class Timeout:
    """Fail instead of hanging if conversion stops making progress.

    Uses SIGALRM where available (macOS, Linux, CI). Windows has no SIGALRM, so the guard is
    skipped there and a regression would hang instead of failing.
    """

    def __enter__(self):
        if hasattr(signal, 'SIGALRM'):
            signal.signal(signal.SIGALRM, self._fail)
            signal.alarm(5)

    def __exit__(self, *exc):
        if hasattr(signal, 'SIGALRM'):
            signal.alarm(0)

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

    def test_diagram_without_alt_text_names_the_post_and_diagram(self):
        with self.assertRaisesRegex(build.BuildError, r'post 09: diagram 1 \(line 3\) needs exactly one'):
            convert('Intro\n\n```mermaid\nflowchart LR\n  A --> B\n```\n')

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

    def test_previously_links_to_the_earlier_part_only_when_it_exists(self):
        body = '<p><em>Previously: earlier work.</em></p>'
        self.assertEqual(build.add_series_links(body, 2, {}), body)
        self.assertIn('<a href="https://blog.example/p1">Previously</a>:', build.add_series_links(body, 2, {1: 'https://blog.example/p1'}))


if __name__ == '__main__':
    unittest.main()
