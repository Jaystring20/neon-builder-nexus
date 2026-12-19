// usage: node render_carousel.js brand.json content.json outdir
// Renders each slide to a 1080x1350 PNG and builds carousel.pdf.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ICONS = require('./icons.js');
const [bp, cp, out] = process.argv.slice(2, 5);
if (!bp || !cp || !out) { console.error('usage: render_carousel.js brand.json content.json outdir'); process.exit(1); }
const DEFAULTS = { mode: 'dark', accentText: '', mono: 'JetBrains Mono', accentInk: '#111', line: 'rgba(255,255,255,.18)', muted: 'rgba(255,255,255,.62)', ink: '#fff', font: 'Poppins', logo: '', title: '', handle: '' };
const normBrand = b => { const x = Object.assign({}, DEFAULTS, b); x.accentText = x.accentText || x.accent; return x; };
const B = normBrand(JSON.parse(fs.readFileSync(bp)));
const ALT = process.argv[5] ? normBrand(JSON.parse(fs.readFileSync(process.argv[5]))) : null; // optional second brand file (e.g. the dark twin): slides with "tone":"alt" use it
const C = JSON.parse(fs.readFileSync(cp)); const base = path.dirname(path.resolve(cp));
const baseB = path.dirname(path.resolve(bp));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (p, dirs = [base, baseB]) => { if (!p) return ''; for (const d of dirs) { const f = path.resolve(d, p); if (fs.existsSync(f)) { const ext = path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg'); return `data:image/${ext};base64,${fs.readFileSync(f).toString('base64')}`; } } return ''; };
const logoOf = b => img(b.logo, [base, path.dirname(path.resolve(bp)), ...(process.argv[5] ? [path.dirname(path.resolve(process.argv[5]))] : [])]); const N = C.slides.length;
const ic = (n, s = 44, sw = 2.1) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ICONS.star}</svg>`;
const tile = (n, s = 96, on = false) => `<div class="tile ${on ? 'on' : ''}" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * .3)}px">${ic(n, Math.round(s * .5))}</div>`;
const makeCss = (B, light) => `
@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(B.font)}:wght@400;600;800&family=${encodeURIComponent(B.mono)}:wght@500&display=swap');
:root{--g:${B.ground};--glow:${B.glow};--a:${B.accent};--at:${B.accentText};--ai:${B.accentInk};--ink:${B.ink};--m:${B.muted};--line:${B.line};--card:${light ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.07)'}}
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;background:var(--g)}
body{font-family:'${B.font}',system-ui,sans-serif;color:var(--ink)}
.s{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(70% 55% at 92% 0%,var(--glow),transparent 70%),radial-gradient(50% 40% at 0% 100%,${light ? 'rgba(0,0,0,.05)' : 'rgba(0,0,0,.35)'},transparent 70%),var(--g)}
.s::before{content:"";position:absolute;inset:0;background-image:radial-gradient(${light ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.16)'} 1.4px,transparent 1.8px);background-size:60px 60px;opacity:.5}
.s::after{content:"";position:absolute;inset:0;opacity:.07;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}
.bg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}.bgv{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,${B.ground}f2 0%,${B.ground}b0 45%,${B.ground}f7 100%)}
.strip{position:absolute;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;font-size:30px;z-index:5}
.strip.t{top:60px}.strip.b{bottom:60px}.strip img{height:64px;border-radius:14px}.mark{font-weight:800;font-size:34px;letter-spacing:-.02em}
.pill{border:2px solid var(--line);border-radius:99px;padding:8px 28px;font-family:'${B.mono}',monospace;font-size:28px}
.swipe{background:var(--a);color:var(--ai);border-radius:99px;padding:12px 34px;font-weight:600;font-size:28px}
.who{line-height:1.25;font-weight:600}.who small{display:block;color:var(--m);font-weight:400;font-size:25px}
.dot{color:var(--at)}
.hl{position:absolute;left:70px;right:70px;top:210px;font-weight:800;font-size:${B.hookSize || 120}px;line-height:1.03;letter-spacing:-.045em;z-index:3}
.sel{position:relative;display:inline-block;border:6px solid var(--a);padding:0 20px;margin:78px 0 14px}
.sel i{position:absolute;width:26px;height:26px;background:#fff;border:6px solid var(--a)}
.sel i:nth-child(1){left:-16px;top:-16px}.sel i:nth-child(2){right:-16px;top:-16px}.sel i:nth-child(3){left:-16px;bottom:-16px}.sel i:nth-child(4){right:-16px;bottom:-16px}
.tag{position:absolute;left:-6px;top:-62px;background:var(--a);color:var(--ai);font-size:30px;letter-spacing:0;padding:6px 22px;border-radius:14px 14px 14px 0;font-weight:600}
.num{position:absolute;left:70px;top:170px;width:84px;height:84px;border-radius:26px;background:var(--a);color:var(--ai);font-weight:800;font-size:48px;display:grid;place-items:center;z-index:3}
.h2{position:absolute;left:70px;right:70px;top:280px;font-weight:600;font-size:84px;line-height:1.07;letter-spacing:-.03em;z-index:3}.h2 b{color:var(--at);font-weight:800}
.p{position:absolute;left:70px;right:90px;top:1040px;font-size:35px;line-height:1.4;color:var(--m);z-index:3}
.prog{position:absolute;left:70px;right:70px;bottom:150px;display:flex;gap:14px;z-index:3}
.prog span{flex:1;height:12px;border-radius:99px;background:var(--line)}.prog span.on{background:var(--a)}
/* visuals live in a fixed 940x500 stage */
.vis{position:absolute;left:70px;width:940px;height:500px;z-index:3;top:520px}
.vis.low{top:800px;transform-origin:50% 0;transform:scale(.78)}.vis.top{top:190px;transform-origin:50% 0;transform:scale(.78)}
.tile{display:grid;place-items:center;color:var(--at);background:linear-gradient(145deg,${light ? 'rgba(255,255,255,.9),rgba(255,255,255,.55)' : 'rgba(255,255,255,.13),rgba(255,255,255,.04)'});border:2px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,${light ? '.10' : '.35'}),inset 0 1px 0 rgba(255,255,255,${light ? '.8' : '.18'})}
.tile.on{background:var(--a);color:var(--ai);border-color:transparent;box-shadow:0 20px 60px color-mix(in srgb,var(--a) 45%,transparent)}
.card{background:var(--card);border:2px solid var(--line);border-radius:36px}
.glowdisc{position:absolute;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--a) 38%,transparent),transparent 68%);filter:blur(6px)}
.lbl{font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:var(--m)}
.cap{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:30px;color:var(--m)}
.cards{position:absolute;left:70px;right:70px;top:540px;display:grid;gap:26px;z-index:3}.cardi{padding:34px 44px}.cardi small{display:block;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:var(--m);margin-bottom:8px}.cardi div{font-size:46px;font-weight:800;letter-spacing:-.02em}
.photo{position:absolute;left:70px;top:190px;width:940px;height:470px;border-radius:44px;overflow:hidden;border:4px solid var(--line);z-index:3;background:var(--glow)}.photo img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.q{position:absolute;left:70px;right:70px;top:790px;font-weight:800;font-size:84px;line-height:1.08;letter-spacing:-.035em;z-index:3}
.btn{position:absolute;left:70px;bottom:200px;background:var(--a);color:var(--ai);border-radius:99px;padding:26px 64px;font-weight:800;font-size:44px;z-index:3}
.statement{position:absolute;left:70px;right:70px;top:430px;font-weight:800;font-size:${B.statementSize || 112}px;line-height:1.04;letter-spacing:-.04em;z-index:3}.statement b{color:var(--at)}.rule{position:absolute;left:70px;top:380px;width:150px;height:12px;border-radius:99px;background:var(--a);z-index:3}
`;
// ---- visuals (940 x 500 stage) ----
const V = {
  hero(v) { // one big icon tile with orbiting context icons: use for a topic that has no data
    const pos = [[70, 40], [770, 40], [20, 330], [820, 340], [430, 400]];
    const orbit = (v.orbit || []).slice(0, 5);
    const lines = orbit.map((_, i) => `<line x1="470" y1="230" x2="${pos[i][0] + 55}" y2="${pos[i][1] + 55}" stroke="var(--line)" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round"/>`).join('');
    return `<div class="glowdisc" style="left:250px;top:30px;width:440px;height:440px"></div><svg width="940" height="500" style="position:absolute;inset:0">${lines}</svg>
      ${orbit.map((n, i) => `<div style="position:absolute;left:${pos[i][0]}px;top:${pos[i][1]}px">${tile(n, 110)}</div>`).join('')}
      <div style="position:absolute;left:330px;top:110px">${tile(v.icon || 'star', 280, true)}</div>${v.caption ? `<div class="cap">${esc(v.caption)}</div>` : ''}`;
  },
  flow(v) { // a process: 3 or 4 nodes joined by arrows
    const n = v.items; const longest = Math.max(...n.map(x => Math.max(...String(x.label || '').split(' ').map(w => w.length)))); const horiz = (v.dir || (n.length <= 3 ? 'h' : 'v')) === 'h';
    if (horiz) { const w = Math.floor((940 - (n.length - 1) * 70) / n.length); const lf = Math.min(40, Math.floor((w - 56) / (0.68 * longest)));
      return `<div style="display:flex;align-items:center;justify-content:space-between;height:100%">${n.map((x, i) => `<div class="card" style="width:${w}px;height:380px;padding:34px 24px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:22px;${i === n.length - 1 ? 'border-color:var(--a)' : ''}">${tile(x.icon, 110, i === n.length - 1)}<div style="font-size:${lf}px;font-weight:800;letter-spacing:-.02em;line-height:1.1">${esc(x.label)}</div>${x.sub ? `<div style="font-size:31px;color:var(--m);line-height:1.3">${esc(x.sub)}</div>` : ''}</div>${i < n.length - 1 ? `<div style="color:var(--at);margin:0 -4px">${ic('arrow', 54, 2.6)}</div>` : ''}`).join('')}</div>`; }
    const h = Math.floor((500 - (n.length - 1) * 34) / n.length);
    return `<div style="display:flex;flex-direction:column;gap:34px;position:relative">${n.map((x, i) => `<div class="card" style="height:${h}px;display:flex;align-items:center;gap:30px;padding:0 34px;${i === n.length - 1 ? 'border-color:var(--a)' : ''}">${tile(x.icon, Math.min(96, h - 28), i === n.length - 1)}<div><div style="font-size:42px;font-weight:800;letter-spacing:-.02em">${esc(x.label)}</div>${x.sub ? `<div style="font-size:31px;color:var(--m);margin-top:4px">${esc(x.sub)}</div>` : ''}</div>${i < n.length - 1 ? `<div style="position:absolute;right:50px;margin-top:${h + 8}px;color:var(--a);transform:rotate(90deg)">${ic('arrow', 40, 2.6)}</div>` : ''}</div>`).join('')}</div>`;
  },
  compare(v) { // myth vs truth, before vs after, them vs us
    const side = (s, good) => { const mk = n => v.neutral ? '<i style="display:block;width:14px;height:14px;border-radius:50%;background:' + (good ? 'var(--at)' : 'var(--m)') + ';margin:10px 10px 0 6px"></i>' : ic(n, 34, 2.6); return `<div class="card" style="flex:1;padding:34px 26px;display:flex;flex-direction:column;gap:${v.neutral ? 30 : 20}px;height:500px;${v.neutral ? 'justify-content:center;' : ''}${good ? 'border-color:var(--a);background:color-mix(in srgb,var(--a) 10%,transparent)' : ''}"><div class="lbl" style="${good ? 'color:var(--at)' : ''}">${esc(s.label)}</div><div style="font-size:44px;font-weight:800;line-height:1.05;letter-spacing:-.03em">${esc(s.title)}</div><div style="display:flex;flex-direction:column;gap:${v.neutral ? 28 : 20}px;margin-top:6px">${(s.points || []).map(p => `<div style="display:flex;gap:16px;align-items:flex-start;font-size:32px;line-height:1.25"><span style="flex:none;margin-top:2px;color:${good ? 'var(--at)' : 'var(--m)'}">${mk(good ? 'check' : 'x')}</span><span style="color:${good ? 'var(--ink)' : 'var(--m)'}">${esc(p)}</span></div>`).join('')}</div></div>`; };
    return `<div style="display:flex;gap:28px;height:100%">${side(v.left, v.neutral ? v.hi === 'left' : false)}${side(v.right, v.neutral ? v.hi === 'right' : true)}</div>`;
  },
  stat(v) { // one real number, big. Needs a source in content.json
    return `<div class="glowdisc" style="left:170px;top:-10px;width:600px;height:520px"></div><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font-size:${String(v.value).length > 7 ? 150 : String(v.value).length > 5 ? 190 : 250}px;font-weight:800;letter-spacing:-.06em;line-height:1;color:var(--at)">${esc(v.value)}</div><div style="font-size:48px;font-weight:600;margin-top:16px;max-width:820px;line-height:1.15">${esc(v.label)}</div>${v.sub ? `<div style="font-size:28px;color:var(--m);margin-top:16px">${esc(v.sub)}</div>` : ''}</div>`;
  },
  bars(v) { // real values only, 0 to 100 is relative length; hi = index to highlight
    return `<div style="display:flex;flex-direction:column;justify-content:center;gap:34px;height:100%">${v.items.map((x, i) => `<div><div style="display:flex;justify-content:space-between;font-size:32px;margin-bottom:12px"><span style="font-weight:600">${esc(x.label)}</span><span style="color:${i === (v.hi ?? -1) ? 'var(--at)' : 'var(--m)'};font-weight:800">${esc(x.text ?? x.value)}</span></div><div style="height:34px;border-radius:99px;background:var(--line)"><div style="height:100%;width:${Math.max(4, Math.min(100, x.value))}%;border-radius:99px;background:${i === (v.hi ?? -1) ? 'var(--a)' : 'color-mix(in srgb,var(--ink) 40%,transparent)'}"></div></div></div>`).join('')}</div>`;
  },
  grid(v) { // 4 or 6 things that belong together
    const n = v.items; const cols = n.length > 4 ? 3 : 2; const rows = Math.ceil(n.length / cols);
    return `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:24px;height:100%">${n.map((x, i) => `<div class="card" style="display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:18px;padding:0 30px;height:${Math.floor((500 - (rows - 1) * 24) / rows)}px">${tile(x.icon, rows > 2 ? 84 : 92, i === (v.hi ?? -1))}<div style="font-size:${cols === 3 ? 32 : 38}px;font-weight:800;letter-spacing:-.02em;line-height:1.1">${esc(x.label)}</div></div>`).join('')}</div>`;
  },
  steps(v) { // numbered timeline for a sequence of 3 to 4 actions
    const n = v.items; const h = Math.floor(500 / n.length);
    return `<div style="position:relative;height:100%"><div style="position:absolute;left:47px;top:50px;bottom:50px;width:4px;background:var(--line);border-radius:4px"></div>${n.map((x, i) => `<div style="position:absolute;left:0;right:0;top:${i * h}px;height:${h}px;display:flex;align-items:center;gap:34px"><div style="position:relative;z-index:2;flex:none;width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:44px;${i === n.length - 1 ? 'background:var(--a);color:var(--ai)' : 'background:var(--g);border:3px solid var(--a);color:var(--a)'}">${i + 1}</div><div><div style="font-size:44px;font-weight:800;letter-spacing:-.02em;line-height:1.1">${esc(x.title)}</div>${x.text ? `<div style="font-size:33px;color:var(--m);margin-top:6px;line-height:1.3">${esc(x.text)}</div>` : ''}</div></div>`).join('')}</div>`;
  },
  quote(v) { // a real line someone said. Needs a real source
    return `<div class="card" style="height:100%;padding:56px 56px;display:flex;flex-direction:column;justify-content:center;gap:28px"><div style="color:var(--at);font-size:190px;line-height:.6;font-weight:800">&ldquo;</div><div style="font-size:54px;font-weight:600;line-height:1.18;letter-spacing:-.02em">${esc(v.text)}</div>${v.by ? `<div class="lbl">${esc(v.by)}</div>` : ''}</div>`;
  },
  device(v) { // a real screenshot in a frame
    const d = img(v.image); const ph = v.frame === 'phone';
    return `<div style="position:absolute;left:${ph ? 320 : 50}px;right:${ph ? 320 : 50}px;top:0;height:${ph ? 440 : 410}px;border-radius:${ph ? 54 : 30}px;border:4px solid var(--line);overflow:hidden;background:var(--card);box-shadow:0 40px 90px rgba(0,0,0,.45);transform:rotate(-2deg)">${ph ? '' : `<div style="height:46px;border-bottom:3px solid var(--line);display:flex;align-items:center;gap:10px;padding:0 18px">${'<i style="width:14px;height:14px;border-radius:50%;background:var(--line)"></i>'.repeat(3)}</div>`}${d ? `<img src="${d}" style="width:100%;display:block;object-fit:cover;object-position:top;height:calc(100% - ${ph ? 0 : 46}px)">` : ''}</div>${v.label ? `<div class="cap" style="text-align:center"><b style="color:var(--at);font-weight:600">${esc(v.label)}</b></div>` : ''}`;
  },
  photo(v) { // a real photo of the real thing
    const d = img(v.image);
    return `<div style="position:absolute;inset:0 0 40px 0;border-radius:40px;overflow:hidden;border:4px solid var(--line);background:var(--glow)">${d ? `<img src="${d}" style="width:100%;height:100%;object-fit:cover">` : ''}</div>${v.caption ? `<div style="position:absolute;left:28px;bottom:70px;background:var(--a);color:var(--ai);font-weight:600;font-size:30px;padding:8px 24px;border-radius:99px">${esc(v.caption)}</div>` : ''}`;
  },
};
const endDot = t => /[?!.]\s*$/.test(String(t || '')) ? '' : '<span class="dot">.</span>';
const vis = (v, pos) => v && V[v.type] ? `<div class="vis ${pos === true ? 'low' : pos || ''}">${V[v.type](v)}</div>` : '';
const strips = (i, last, B, logo) => `<div class="strip t">${logo ? `<img src="${logo}" alt="">` : `<span class="mark">${esc(B.name.split(' ').map(w => w[0]).join('').slice(0, 3))}</span>`}<span class="pill">${i + 1}/${N}</span></div>
<div class="strip b"><div class="who">${esc(B.name)}<small>${esc(B.title)}</small></div>${last ? `<span style="color:var(--m);font-size:28px">${esc(B.handle)}</span>` : `<span class="swipe">Swipe &rarr;</span>`}</div>`;
const prog = i => `<div class="prog">${C.slides.map((_, k) => `<span class="${k <= i ? 'on' : ''}"></span>`).join('')}</div>`;
const body = (s, i) => {
  const bgi = img(s.bgImage); const bg = bgi ? `<div class="bg" style="background-image:url(${bgi})"></div><div class="bgv"></div>` : '';
  let b = '';
  if (s.type === 'hook') b = `<div class="hl">${esc(s.before)}<br><span class="sel">${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ''}<i></i><i></i><i></i><i></i>${esc(s.selected)}</span><br>${esc(s.after)}${endDot(s.after)}</div>${vis(s.visual, true)}`;
  else if (s.type === 'value') b = `<div class="num">${esc(s.n ?? i)}</div><div class="h2">${esc(s.heading)} <b>${esc(s.accent)}</b></div>${vis(s.visual)}<div class="p">${esc(s.body)}</div>${prog(i)}`;
  else if (s.type === 'statement') b = `<div class="rule"></div><div class="statement">${esc(s.before)} <b>${esc(s.accent)}</b>${esc(s.after || '')}</div>${vis(s.visual)}`;
  else if (s.type === 'cards') b = `<div class="h2" style="top:230px">${esc(s.heading)}${endDot(s.heading)}</div><div class="cards">${s.items.map(c => `<div class="card cardi" style="display:flex;align-items:center;gap:30px">${c.icon ? tile(c.icon, 96, false) : ''}<span><small>${esc(c.label)}</small><div>${esc(c.value)}</div></span></div>`).join('')}</div>`;
  else if (s.type === 'proof' && (s.frame || 'card') === 'card') { const d = img(s.image); b = `<div class="h2" style="top:200px;font-size:76px">${esc(s.heading)}${endDot(s.heading)}</div><div style="position:absolute;left:0;right:0;top:340px;z-index:3;display:flex;justify-content:center"><img src="${d}" style="width:${s.width || 590}px;border-radius:34px;border:4px solid var(--line);box-shadow:0 40px 90px rgba(0,0,0,.5);transform:rotate(-1.6deg)"></div><div style="position:absolute;left:0;right:0;bottom:152px;text-align:center;font-size:30px;z-index:3"><b style="color:var(--at);font-weight:600">${esc(s.label)}</b></div>`; }
  else if (s.type === 'proof') b = `<div class="h2" style="top:230px;font-size:80px">${esc(s.heading)}${endDot(s.heading)}</div>${vis({ type: 'device', image: s.image, label: s.label, frame: s.frame })}`;
  else if (s.type === 'cta') { const d = img(s.photo); b = `${d ? `<div class="photo"><img src="${d}" alt=""></div>` : s.visual ? vis(s.visual, 'top') : ''}<div class="q" style="${d ? 'top:720px;font-size:80px' : s.visual ? 'top:640px;font-size:92px' : 'top:330px;font-size:112px'}">${esc(s.question)}</div><div class="btn">${esc(s.button)}</div>`; }
  return bg + b;
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const files = [];
  for (let i = 0; i < N; i++) {
    const Bx = (C.slides[i].tone === 'alt' && ALT) ? ALT : B; const css = makeCss(Bx, Bx.mode === 'light');
    await pg.setContent(`<style>${css}</style><div class="s">${strips(i, i === N - 1, Bx, logoOf(Bx))}${body(C.slides[i], i)}</div>`, { waitUntil: 'networkidle' }).catch(() => {});
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
    const f = path.join(out, `slide-${String(i + 1).padStart(2, '0')}.png`); await pg.screenshot({ path: f }); files.push(f);
  }
  const html = `<style>@page{size:1080px 1350px;margin:0}body{margin:0}img{display:block;width:1080px;height:1350px;page-break-after:always}</style>${files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}`;
  await pg.setContent(html); await pg.pdf({ path: path.join(out, 'carousel.pdf'), width: '1080px', height: '1350px', printBackground: true });
  await b.close(); console.log('rendered', files.length, 'slides to', out);
})();
