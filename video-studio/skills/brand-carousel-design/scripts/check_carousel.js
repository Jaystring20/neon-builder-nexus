// usage: node check_carousel.js content.json   -> prints errors (fix) and warnings (decide). Exit 1 on errors.
// Encodes Hook, Story, Next Step plus the design rules, so the framework is checked, not just remembered.
const fs = require('fs'); const ICONS = require('./icons.js');
const C = JSON.parse(fs.readFileSync(process.argv[2])); const S = C.slides || []; const br = C.brief || {};
const errors = [], warns = []; const e = m => errors.push(m), w = m => warns.push(m);
const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const allText = JSON.stringify(S);
const NEEDS_PROOF = ['number reveal', 'mistake confession', 'before / after', 'before/after', 'insider secret', 'the receipt', 'time anchor', 'unpopular rule', 'walk-away', 'direct value'];
// brief
for (const k of ['reader', 'belief', 'hookType', 'proof', 'nextStep']) if (!br[k]) w(`brief.${k} is empty. Fill the brief before designing.`);
if (br.hookFormula && NEEDS_PROOF.includes(String(br.hookFormula).toLowerCase()) && /none|no proof|n\/a/i.test(br.proof || 'none')) e(`Hook formula "${br.hookFormula}" needs real proof, and brief.proof says there is none. Choose another formula.`);
// structure
if (S.length < 6 || S.length > 10) w(`${S.length} slides. The framework uses 6 to 10 (shorter sets keep the order: hook, interest, practical, CTA).`);
if (!S.length || S[0].type !== 'hook') e('Slide 1 must be a hook.');
if (S.length && S[S.length - 1].type !== 'cta') e('The last slide must be a cta with one action.');
if (S.filter(s => s.type === 'cta').length > 1) e('Only one cta slide: one action per post.');
if (!S.some(s => s.beat === 'turn')) w('No slide is tagged beat:"turn". A story needs the turn that changes the reader\'s mind. Never skip it.');
if (!S.some(s => s.beat === 'myth' || s.beat === 'hook')) w('No beginning (beat "myth") found: say what the reader already believes.');
// hook
const h = S[0]; if (h && h.type === 'hook') { const n = words(h.before) + words(h.selected) + words(h.after); if (n > 12) e(`Hook is ${n} words. Keep it to 12 or fewer so it reads in one second.`); if (!h.visual && !h.bgImage) w('Hook has no image. The framework asks for one headline, one image and a clear promise.'); }
// visuals and text per slide
let styles = new Set();
S.forEach((s, i) => {
  const at = `Slide ${i + 1}`;
  if (s.type === 'value') {
    if (!s.visual) e(`${at}: value slides need a visual (one point, a little text, a lot of visual).`);
    if (words(s.body) > 20) e(`${at}: body is ${words(s.body)} words. Cut it in half (20 max).`);
    if (words(s.heading) + words(s.accent) > 9) w(`${at}: heading is long. One point per slide.`);
  }
  const v = s.visual; if (v) {
    styles.add(v.type);
    const icons = [v.icon, ...(v.orbit || []), ...((v.items || []).map(x => x.icon))].filter(Boolean);
    icons.forEach(n => { if (!ICONS[n]) e(`${at}: unknown icon "${n}". Add it to scripts/icons.js or pick another.`); });
    if (['stat', 'bars'].includes(v.type) && !v.source) e(`${at}: ${v.type} shows numbers, so it needs "source" (where the number comes from). Never invent figures.`);
    if (v.type === 'quote' && !v.by) e(`${at}: a quote needs a named, consenting source in "by".`);
    if (['device', 'photo'].includes(v.type) && !v.image) e(`${at}: ${v.type} needs a real image path.`);
    if (v.type === 'flow' && (v.items.length < 3 || v.items.length > 4)) w(`${at}: flow reads best with 3 or 4 steps.`);
    if (v.type === 'steps' && (v.items.length < 3 || v.items.length > 4)) w(`${at}: steps read best with 3 or 4 items.`);
    if (v.type === 'grid' && ![4, 6].includes(v.items.length)) w(`${at}: grid reads best with 4 or 6 items.`);
  }
  if (s.type === 'proof' && !s.image) e(`${at}: proof needs a real screenshot.`);
});
if (S.length >= 6 && S.filter(s => s.visual).length < Math.ceil(S.length / 2)) w('Fewer than half the slides have a visual. Aim for a visual on almost every slide.');
if (styles.size > 5) w(`${styles.size} different visual types. Keep one image style: same icons, same cards, same accent.`);
// copy
if (/[\u2014\u2013]/.test(allText)) e('Em-dash or en-dash found. Use a comma, a colon or a new sentence.');
for (const b of ['delve', 'tapestry', 'unlock', "in today's fast-paced", 'thoughts?', 'agree?', 'game-changer', 'let that sink in']) if (allText.toLowerCase().includes(b)) w(`Phrase to avoid: "${b}".`);
if (/\b\d+\s?%|\b\d+x\b/i.test(allText) && !allText.includes('"source"')) w('A number or percentage appears. Is it real and can you back it up? Add "source" to the visual or remove it.');
console.log(`${S.length} slides checked.`);
errors.forEach(m => console.log('ERROR  ' + m)); warns.forEach(m => console.log('WARN   ' + m));
if (!errors.length && !warns.length) console.log('Clean.'); process.exit(errors.length ? 1 : 0);
