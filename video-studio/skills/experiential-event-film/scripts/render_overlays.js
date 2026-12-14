// Render overlay cards from one HTML file to transparent 1920x1080 PNGs.
// Usage: node render_overlays.js cards.html outdir id1 id2 ...
// Each id is an element (1920x1080 box) in the page; output is outdir/<id>.png with alpha.
// Needs Playwright with Chromium (npm i playwright && npx playwright install chromium, unless preinstalled).
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [html, out, ...ids] = process.argv.slice(2);
  if (!html || !out || !ids.length) { console.error('usage: node render_overlays.js cards.html outdir id...'); process.exit(1); }
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(html));
  await p.evaluate(() => document.fonts.ready);
  for (const id of ids) await p.locator('#' + id).screenshot({ path: path.join(out, id + '.png'), omitBackground: true });
  await b.close();
  console.log('rendered', ids.length, 'overlays to', out);
})();
