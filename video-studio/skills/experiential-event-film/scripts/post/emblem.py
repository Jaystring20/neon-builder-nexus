"""Pull a logo's icon out of a small raster logo and rebuild it crisp, then set it on a white badge.
Each ink colour becomes its own mask, enlarged K times, smoothed and re-thresholded, then filled flat.
A dot clipped by the image edge is completed as a circle. Use when no vector logo exists.
Usage: python3 emblem.py logo.png out_dir [icon_right_edge_px=150]
Edit INKS to the logo's colours (sample them first). Show the result at card size (about 170 px):
the source's staircase edges still show if it is blown up much larger."""
import sys, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
logo, out = sys.argv[1], sys.argv[2]; XR = int(sys.argv[3]) if len(sys.argv) > 3 else 150
INKS = {"red": (229, 10, 41), "dark": (17, 24, 33), "blue": (51, 90, 163), "grey": (152, 152, 152)}  # PTC logo
EDGE_DOT = "blue"   # ink of a dot cut off at the left edge, or None
a = np.array(Image.open(logo).convert("RGB")).astype(float)[:, :XR]
ink = ~((a[..., 0] > 215) & (a[..., 1] > 215) & (a[..., 2] > 215))
names = list(INKS); S = np.array([INKS[n] for n in names], float)
cls = (((a[..., None, :] - S[None, None]) ** 2).sum(-1)).argmin(-1)
PADL = 0; dot = None
if EDGE_DOT:
    m = ink & (cls == names.index(EDGE_DOT)); m[:, 14:] = False
    if m.any():
        ys, xs = np.where(m); r = (ys.max() - ys.min() + 1) / 2; cy = (ys.min() + ys.max()) / 2; cx = xs.max() + 0.5 - r
        PADL = int(np.ceil(max(0, r - cx))) + 3; dot = (cx, cy, r)
ys, xs = np.where(ink); y0, y1, x1 = ys.min() - 4, ys.max() + 5, xs.max() + 5
K = 8; W, H = (x1 + PADL) * K, (y1 - y0) * K; px = np.zeros((H, W, 4))
for i, n in enumerate(names):
    mask = np.zeros((y1 - y0, x1 + PADL), np.uint8); mask[:, PADL:] = (ink & (cls == i))[y0:y1, :x1] * 255
    im = Image.fromarray(mask, "L").resize((W, H), Image.BICUBIC)
    if dot and n == EDGE_DOT:
        cx, cy, r = dot; X, Y = (cx + PADL) * K, (cy - y0) * K
        ImageDraw.Draw(im).ellipse((X - r * K, Y - r * K, X + r * K, Y + r * K), fill=255)
    cov = np.clip((np.array(im.filter(ImageFilter.GaussianBlur(K * 0.8)), float) / 255 - 0.43) / 0.14, 0, 1)
    px[..., :3] = px[..., :3] * (1 - cov[..., None]) + np.array(INKS[n]) * cov[..., None]; px[..., 3] = np.maximum(px[..., 3], cov)
emb = Image.fromarray(np.dstack([px[..., :3], px[..., 3] * 255]).astype(np.uint8), "RGBA"); emb = emb.crop(emb.getbbox())
os.makedirs(out, exist_ok=True); emb.save(f"{out}/emblem_hd.png")
w, h = emb.size; D = int(max(w, h) * 1.3); b = Image.new("RGBA", (D + 80, D + 80), (0, 0, 0, 0))
sh = Image.new("L", b.size, 0); ImageDraw.Draw(sh).ellipse((40, 52, 40 + D, 52 + D), fill=110)
b.paste((0, 0, 30, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(26)))
ImageDraw.Draw(b).ellipse((40, 40, 40 + D, 40 + D), fill=(255, 255, 255, 255))
b.alpha_composite(emb, ((b.width - w) // 2, (b.height - h) // 2)); b.save(f"{out}/badge.png")
print("wrote", f"{out}/emblem_hd.png", f"{out}/badge.png")
