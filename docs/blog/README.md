# Blog series: Small app, real engineering

A series about how this repository was built, published at <https://trystwithmydestinyblog.wordpress.com/>.

| Path | Contents |
| --- | --- |
| [blog-plan.md](blog-plan.md) | Series outline and editorial decisions |
| [posts/](posts/) | Source of each post in Markdown, with Mermaid diagrams |
| [images/](images/) | Diagram images and screenshots as uploaded to WordPress, one folder per part |
| [tools/](tools/) | Scripts that convert, render and upload the posts |
| `wordpress/upload-state.json` | WordPress post and image IDs, so updates reuse them |

## Updating the blog

Edit the Markdown in `posts/`, then run from the repository root:

```sh
python3 docs/blog/tools/build_wordpress.py
node docs/blog/tools/render_diagrams.cjs "$PWD/tests-e2e/node_modules/playwright"
python3 docs/blog/tools/upload_wordpress.py --check
python3 docs/blog/tools/upload_wordpress.py
```

- The build writes WordPress HTML to `wordpress/` (not tracked) and adds links between parts that already exist on the blog.
- Rendering downloads Mermaid 11.17.2 from the jsDelivr CDN, checks its SHA-256 against the value pinned in `tools/render_diagrams.cjs`, and runs it in headless Chromium, so it needs network access. Re-rendering an unchanged diagram can change a few antialiased pixels; restore such images with `git checkout` instead of uploading them again.
- The upload signs in over XML-RPC with a WordPress.com application password read from `~/.config/todo-blog/wordpress.env` (`WP_SITE`, `WP_USER`, `WP_APP_PASSWORD`; mode 600). Never commit that file.
- New posts are created as drafts. Updates keep each post's current status and overwrite edits made in the WordPress editor.
- To publish a new part, publish its draft in the WordPress editor, add its link to the series section of every post, then build and upload again.
- Every Mermaid block needs exactly one alt-text comment line, for example `%% alt: Bar chart of commits per day`. Mermaid ignores it; the build uses it as the image's alt text and stops with the post and diagram number if it is missing.
- Add a screenshot on its own line, for example `![Todo list with sample tasks](images/05/screenshot-task-list.png)`. Use the post's two-digit part folder and a `screenshot-<name>.png` filename. Add an optional italic caption below it. The build reports the post and line for missing alt text or an invalid path.
- Mermaid cuts text off at `#`, so write it as `#35;` in diagram labels and messages, for example `C#35;`.
- The upload re-uploads an image only when its content hash differs from the one recorded in `wordpress/upload-state.json`.
- Tests: `python3 -B -m unittest sh-scripts/tests/test_blog_tools.py`.
