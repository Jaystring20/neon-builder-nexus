"""Word-timed captions from the voice-over. Writes a styled .ass (burn-in) and an .srt (sidecar).
Phrases break on pauses over 0.35 s, after sentence ends, or after 7 words. Captions are hidden while a card is on screen."""
import json, sys
TEXT = "vo_v6_text.json"
CARDS = [(0,1.6),(2.31,4.96),(6.83,9.48),(30.62,36.32),(38.78,42.28),(42.99,46.04),(47.25,49.75),(49.75,52.80),
         (66.77,67.45),(67.45,68.50),(69.51,70.66),(71.25,73.30),(78.25,80.70),(85.20,88.05)]
def phrases(words):
    out, cur = [], []
    for i, (w, a, b) in enumerate(words):
        cur.append((w, a, b))
        nxt = words[i + 1][1] if i + 1 < len(words) else None
        end_sentence = w.endswith((".", "?", "!"))
        at_comma = w.endswith(",") and len(cur) >= 4
        if nxt is None or nxt - b > 0.35 or end_sentence or at_comma or len(cur) >= 7:
            out.append(cur); cur = []
    return out
def on_card(a, b):
    return any(not (b <= ca or a >= cb) for ca, cb in CARDS)
def ts(t, srt=False):
    h, m = int(t // 3600), int(t % 3600 // 60); s = t % 60
    return f"{h:01d}:{m:02d}:{s:05.2f}".replace(".", ",") if srt else f"{h:01d}:{m:02d}:{s:05.2f}"
def build(out_ass, out_srt):
    words = [(w, a, b) for w, a, b in json.load(open(TEXT))]
    lines = []
    for ph in phrases(words):
        a = max(0.0, ph[0][1] - 0.05); b = ph[-1][2] + 0.25
        b = max(b, a + 1.2)
        if on_card(a, b):
            continue
        text = " ".join(w for w, _, _ in ph)
        if lines and a < lines[-1][1]:            # never overlap the caption before it
            pa, pb, pt = lines[-1]; lines[-1] = (pa, max(pa + 0.6, a - 0.04), pt)
        lines.append((a, b, text))
    head = ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\n\n[V4+ Styles]\n"
            "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,"
            "BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\n"
            "Style: Cap,DM Sans,46,&H00FFFFFF,&H000000FF,&H00000000,&H9A1E105C,-1,0,3,14,0,2,300,300,88,1\n\n"
            "[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n")
    body = "".join(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(120,160)}}{t}\n" for a, b, t in lines)
    open(out_ass, "w", encoding="utf-8").write(head + body)
    with open(out_srt, "w", encoding="utf-8") as f:
        for i, (a, b, t) in enumerate(lines, 1):
            f.write(f"{i}\n{ts(a, True)} --> {ts(b, True)}\n{t}\n\n")
    return lines
if __name__ == "__main__":
    lines = build("captions.ass", "captions.srt")
    print(len(lines), "caption lines")
    for a, b, t in lines[:6]: print(f"{a:6.2f}-{b:6.2f}  {t}")
