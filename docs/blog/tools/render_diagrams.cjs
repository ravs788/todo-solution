// Render docs/blog/wordpress/diagrams.json to docs/blog/images/<post>/figure-NN.png at 2x.
// Usage: node docs/blog/tools/render_diagrams.cjs <path to playwright package>
//
// Mermaid is pinned to one exact release. The script downloads it, checks its SHA-256 and
// only then runs it in Chromium, so a changed or compromised CDN file cannot alter the
// published images. To upgrade, change both constants together after reviewing the release.
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const { chromium } = require(process.argv[2]);
const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js';
const MERMAID_SHA256 = '581ed7d74bd9048d0e3a91363927d72ef22942d7722546b27f7cc29e35390eb8';
const root = path.resolve(__dirname, '..');
const diagrams = JSON.parse(fs.readFileSync(path.join(root, 'wordpress', 'diagrams.json'), 'utf8'));

async function loadMermaid() {
  const response = await fetch(MERMAID_URL);
  if (!response.ok) throw new Error(`Mermaid download failed: HTTP ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  const digest = crypto.createHash('sha256').update(source).digest('hex');
  if (digest !== MERMAID_SHA256) throw new Error(`Mermaid hash mismatch: expected ${MERMAID_SHA256}, got ${digest}`);
  return source.toString('utf8');
}

(async () => {
  const mermaidSource = await loadMermaid();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  await page.setContent('<html><body style="margin:0;background:#fff"><div id="o"></div></body></html>');
  await page.addScriptTag({ content: mermaidSource });
  await page.evaluate(() => mermaid.initialize({ startOnLoad: false, theme: 'default', fontFamily: 'Helvetica, Arial, sans-serif' }));
  let n = 0;
  for (const d of diagrams) {
    const dir = path.join(root, 'images', d.post);
    fs.mkdirSync(dir, { recursive: true });
    const ok = await page.evaluate(async ({ code, id }) => {
      try {
        const { svg } = await mermaid.render(id, code);
        document.getElementById('o').innerHTML = `<div id="w" style="display:inline-block;padding:16px;background:#fff">${svg}</div>`;
        const s = document.querySelector('#w svg');
        const vb = s.viewBox.baseVal;
        if (vb && vb.width) { const w = Math.min(960, vb.width); s.style.maxWidth = 'none'; s.setAttribute('width', w); s.setAttribute('height', vb.height * w / vb.width); }
        return true;
      } catch (e) { return String(e.message || e); }
    }, { code: d.code, id: `g${d.post}_${d.file.replace(/\W/g, '')}` });
    if (ok !== true) { console.error(d.post, d.file, ok); process.exitCode = 1; continue; }
    await page.locator('#w').screenshot({ path: path.join(dir, d.file) });
    n++;
  }
  await browser.close();
  console.log(`rendered ${n} of ${diagrams.length} with mermaid 11.17.2`);
})().catch(error => { console.error(error.message); process.exit(1); });
