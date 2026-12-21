"""Animated type cards for the PTC film. Each text card is rendered frame by frame (transparent),
with a staged entrance, a small brand-tile accent and a timed exit. Output: anim/cards_motion.html + anim/cards.json.
Easing: expo-out for text, back-out (slight overshoot) for single words and tiles."""
import json, os
F = os.path.abspath("../umoja/fonts/") + "/"
EXIT = 0.28  # seconds for the exit, placed at the end of each card
# id, on-screen duration (matches comp.py), tint alpha, items: (class, text, start time) or ("tile"/"rule", "", start)
CARDS = [
 ("tenyears", 2.65, 0.74, [("s","more than",0.00),("b","10 YEARS",0.18),("u","helping organisations grow",0.60),("tile","",0.05)]),
 ("canada",   2.65, 0.74, [("s","from",0.00),("m","CANADA TO AFRICA",0.20),("m","AND BEYOND",0.34),("rule","",0.70)]),
 ("four",     5.70, 0.74, [("s","four ways we build",0.00),("m","CONSULTING · TRAINING",0.25),("m","RETREATS · COACHING",0.42),("tile","",0.05),("rule","",0.80)]),
 ("reach",    3.50, 0.74, [("s","in class, on retreat,",0.00),("m","VIRTUAL OR HYBRID",0.22),("rule","",0.70)]),
 ("lagos",    3.05, 0.74, [("s","from Kitchener to",0.00),("m","LAGOS",0.20),("u","global expertise · local relevance",0.55),("tile","",0.05)]),
 ("program1", 2.50, 0.74, [("s","leading through",0.00),("m","CHANGE",0.20),("rule","",0.60)]),
 ("program2", 3.05, 0.74, [("s","six weeks of",0.00),("m","INCLUSIVE CULTURE",0.20),("rule","",0.65)]),
 ("learn",    0.68, 0.90, [("w","LEARN",0.00)]),
 ("grow",     1.05, 0.90, [("w","GROW",0.00)]),
 ("havefun",  1.15, 0.90, [("w","HAVE FUN",0.00)]),
 ("walls",    2.05, 0.90, [("s","and",0.00),("m","BREAK DOWN",0.18),("m","THE WALLS",0.32)]),
 ("promise",  2.45, 0.80, [("s","we",0.00),("m","PROMISE",0.18),("rule","",0.55),("u","it will last",0.70),("tile","",0.05)]),
]
TILE = '<img class="tile" src="ptc_badge.png" alt="">'
def el(cls, text, t0, dur, tout_card):
    if cls == "tile":
        return f'<div class="it" data-k="tile" data-s="{t0}" data-d="0.8">{TILE}</div>'
    if cls == "rule":
        return f'<div class="it rule" data-k="rule" data-s="{t0}" data-d="0.7"></div>'
    d = 0.45 if cls == "w" else 0.55
    k = "word" if cls == "w" else "rise"
    return f'<div class="it {cls}" data-k="{k}" data-s="{t0}" data-d="{d}">{text}</div>'
css = f"""
@font-face{{font-family:DMSans;src:url({F}DMSans.ttf)}}
@font-face{{font-family:Bricolage;src:url(Bricolage.ttf);font-weight:200 800}}
html,body{{margin:0;background:transparent}}
.f{{position:absolute;inset:0;width:1920px;height:1080px;overflow:hidden;display:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;color:#fff}}
.tint{{position:absolute;inset:0;background:rgba(16,30,92,1);opacity:0}}
.it{{position:relative;z-index:2;will-change:transform,opacity,filter}}
.s{{font-family:Bricolage;font-weight:500;font-size:66px;color:#f8c800;line-height:1.1}}
.m{{font-family:Bricolage;font-weight:800;font-size:108px;letter-spacing:.02em;line-height:1.06;margin-top:6px}}
.b{{font-family:Bricolage;font-weight:800;font-size:210px;line-height:1;margin-top:6px}}
.w{{font-family:Bricolage;font-weight:800;font-size:250px;letter-spacing:.03em;line-height:1}}
.u{{font-family:DMSans;font-weight:600;font-size:38px;letter-spacing:.14em;text-transform:uppercase;color:#e6ebff;margin-top:26px}}
.rule{{width:360px;height:5px;background:#08B098;margin:22px 0 0;transform-origin:50% 50%}}
.tile{{display:block;margin:0 auto 22px;transform-origin:50% 50%;width:170px;height:auto}}
"""
out = []
meta = []
for cid, dur, tint, items in CARDS:
    tout = round(dur - EXIT, 3)
    items = sorted(items, key=lambda it: it[0] != "tile")  # brand tile first, above the text
    body = "".join(el(c, t, s, 0, tout) for c, t, s in items)
    out.append(f'<div class="f" id="{cid}"><div class="tint"></div>{body}</div>')
    meta.append({"id": cid, "dur": dur, "tint": tint, "tout": tout, "frames": round(dur * 30)})
html = (f"<!doctype html><html><head><meta charset='utf-8'><style>{css}</style></head>"
        f"<body style='background:transparent'>{''.join(out)}</body></html>")
open("anim/cards_motion.html", "w").write(html)
json.dump(meta, open("anim/cards.json", "w"), indent=1)
print("motion cards", len(meta), "total frames", sum(m["frames"] for m in meta))
