// Render docs/blog/wordpress/diagrams.json to docs/blog/images/<post>/figure-NN.png at 2x.
// Usage: node docs/blog/tools/render_diagrams.cjs <path to playwright package>
const fs = require('fs'), path = require('path');
const { chromium } = require(process.argv[2]);
const root = path.resolve(__dirname, '..');
const diagrams = JSON.parse(fs.readFileSync(path.join(root, 'wordpress', 'diagrams.json'), 'utf8'));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  await page.setContent('<html><body style="margin:0;background:#fff"><div id="o"></div></body></html>');
  await page.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js' });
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
  console.log(`rendered ${n} of ${diagrams.length}`);
})();
