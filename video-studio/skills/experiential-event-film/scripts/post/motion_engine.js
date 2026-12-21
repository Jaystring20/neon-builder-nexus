const EXIT = 0.28;
const clamp = (x) => Math.max(0, Math.min(1, x));
const expo = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
const back = (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
function setT(id, t, meta) {
  document.querySelectorAll('.f').forEach(e => e.style.display = e.id === id ? 'flex' : 'none');
  const m = meta.find(x => x.id === id);
  const card = document.getElementById(id);
  const q = clamp((t - m.tout) / EXIT);
  card.querySelector('.tint').style.opacity = m.tint * clamp(t / 0.2) * (1 - q);
  card.querySelectorAll('.it').forEach(el => {
    const s = parseFloat(el.dataset.s), d = parseFloat(el.dataset.d), k = el.dataset.k;
    const p = clamp((t - s) / d);
    let y = 0, rot = 0, sx = 1, sy = 1, op = 1, bl = 0;
    if (k === 'rise') { const e = expo(p); y = (1 - e) * 50; op = e; bl = (1 - e) * 12; }
    if (k === 'word') { const e = back(p); const sc = 1 + (1 - e) * 0.35; sx = sy = sc; op = clamp(p * 2.2); bl = (1 - clamp(p * 1.7)) * 16; }
    if (k === 'rule') { sx = expo(p); op = p > 0 ? 1 : 0; }
    if (k === 'tile') { const e = back(p); rot = (1 - e) * -90; sx = sy = Math.max(0, e); op = clamp(p * 3); }
    // exit: everything lifts, softens and fades together
    op *= (1 - q); y += -q * 24; bl += q * 8;
    if (k === 'word') { sx *= 1 + q * 0.08; sy *= 1 + q * 0.08; }
    el.style.opacity = op;
    el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
    el.style.transform = `translateY(${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  });
}
