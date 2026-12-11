# Blog series: Small app, real engineering

A series about how this repository was built, published at <https://trystwithmydestinyblog.wordpress.com/>.

| Path | Contents |
| --- | --- |
| [blog-plan.md](blog-plan.md) | Series outline and editorial decisions |
| [posts/](posts/) | Source of each post in Markdown, with Mermaid diagrams |
| [images/](images/) | Diagram images as uploaded to WordPress, one folder per part |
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
- Rendering loads Mermaid 11 from the jsDelivr CDN in headless Chromium, so it needs network access.
- The upload signs in over XML-RPC with a WordPress.com application password read from `~/.config/todo-blog/wordpress.env` (`WP_SITE`, `WP_USER`, `WP_APP_PASSWORD`; mode 600). Never commit that file.
- New posts are created as drafts. Updates keep each post's current status and overwrite edits made in the WordPress editor.
- Every diagram needs alt text in the `ALT` table in `tools/build_wordpress.py`; the build stops if a count does not match.
