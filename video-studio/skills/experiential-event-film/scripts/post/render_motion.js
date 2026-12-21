const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const meta = JSON.parse(fs.readFileSync('anim/cards.json'));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve('anim/cards_motion.html'), { waitUntil: 'load' });
  await p.addScriptTag({ path: path.resolve('anim/engine.js') });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  for (const m of meta) {
    const dir = `anim/${m.id}`; fs.mkdirSync(dir, { recursive: true });
    for (let f = 0; f < m.frames; f++) {
      await p.evaluate(([id, t, mt]) => setT(id, t, mt), [m.id, f / 30, meta]);
      await p.screenshot({ path: `${dir}/f${String(f).padStart(4, '0')}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    }
    console.log('rendered', m.id, m.frames);
  }
  await b.close();
})();
