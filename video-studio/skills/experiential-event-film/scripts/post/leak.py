"""Warm light-leak flash: 16 frames (0.53 s at 30 fps) peaking on frame 8, a gold bloom sweeping right to left.
Writes PNG frames; encode with: ffmpeg -framerate 30 -i out/f%04d.png -c:v qtrle -pix_fmt argb leak.mov
Overlay it so frame 8 lands on the cut (start = cut - 0.267 s). Usage: python3 leak.py out_dir"""
import sys, os, numpy as np
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
W, H = 960, 540; N = 16; PEAK = 8
yy, xx = np.mgrid[0:H, 0:W].astype(float)
gold = np.array([255, 196, 60.0]); amber = np.array([255, 128, 48.0]); cream = np.array([255, 240, 205.0])
for f in range(N):
    p = f / (N - 1); env = np.exp(-((f - PEAK) / 3.2) ** 2)
    cx = W * (1.15 - 0.75 * p); cy = H * (0.35 + 0.15 * p)
    r = np.sqrt((xx - cx) ** 2 + ((yy - cy) * 1.3) ** 2)
    core = np.exp(-(r / (W * 0.28)) ** 2); halo = np.exp(-(r / (W * 0.62)) ** 2)
    col = cream * core[..., None] + gold * (halo - core).clip(0)[..., None] + amber * (1 - halo)[..., None] * 0.6
    a = np.clip(env * (0.85 * core + 0.45 * halo + 0.12), 0, 0.9)
    Image.fromarray(np.dstack([col.clip(0, 255), a * 255]).astype(np.uint8), "RGBA").resize((1920, 1080), Image.BICUBIC).save(f"{out}/f{f:04d}.png")
print("leak frames", N)
