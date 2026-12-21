"""Speed-ramp re-cut. Cut times stay exactly where build2.py put them (VO, cards and captions stay in sync);
selected shots in the energetic stretch play their source at a varying speed instead of 1x:
fast in after the cut (2.6x) easing into slow motion (0.6x), so each shot lands on its moment.
Speed v(x) = 0.6 + 2.0*(1-x)^2 over the shot (x = 0..1); source used = 1.27 x screen time.
Unramped shots reuse the existing s##.mp4 segments. Output: build2/<KEY>/base_ramp.mp4
Usage: PACE=... python3 ramp_cut.py Track_Name"""
import json, os, shutil, subprocess, sys
TRACK = sys.argv[1]; PACE = os.environ.get("PACE", "paced"); KEY = f"{TRACK}_{PACE}"
S = "/tmp/claude-0/s/025992563181/scratchpad/"; LIVE = S + "umoja/live/"
D = os.path.abspath(f"build2/{KEY}") + "/"
plan = json.load(open(D + "plan.json")); durs = json.load(open("durs.json"))
CARDS = [(2.31, 4.96), (6.83, 9.48), (30.62, 36.32), (38.78, 42.28), (42.99, 46.04), (47.25, 52.80),
         (66.77, 68.50), (69.51, 70.66), (71.25, 73.30), (78.25, 80.70), (85.20, 88.05)]
USE = 0.6 + 2.0 / 3   # source seconds per screen second
def covered(a, b):  # share of the shot hidden under a card
    return sum(max(0, min(b, cb) - max(a, ca)) for ca, cb in CARDS) / (b - a)
def src_time(x, d):  # source seconds elapsed at screen fraction x
    return d * (0.6 * x + 2.0 * (1 - (1 - x) ** 3) / 3)
def fps_of(path):
    n, m = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate",
                           "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip().split("/")
    return float(n) / float(m)
def look(p):  # same framing and push or punch as build2.py
    d = p["d"]
    mv = (f"scale=w='1920*(1+0.07*max(0,1-t/0.25))':h='1080*(1+0.07*max(0,1-t/0.25))':eval=frame,crop=1920:1080:(iw-1920)/2:(ih-1080)/2,"
          if p["loud"] else f"scale=w='1920*(1+0.035*t/{d:.3f})':h='1080*(1+0.035*t/{d:.3f})':eval=frame,crop=1920:1080:(iw-1920)/2:(ih-1080)/2,")
    return "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1," + mv + "format=yuv420p"
ramped = []; parts = []
for i, p in enumerate(plan):
    a, b, d = p["a"], p["b"], p["d"]
    src = LIVE + p["clip"] + ".mp4"
    ok = 55.5 <= a < 84.5 and d >= 1.0 and covered(a, b) < 0.5 and durs[p["clip"]] - p["t_in"] >= USE * d + 0.1
    if not ok:
        parts.append(D + f"s{i:02d}.mp4"); continue
    fps = fps_of(src); tmp = D + f"rf{i:02d}/"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(p["t_in"]), "-i", src, "-t", f"{USE*d+0.1:.3f}",
                    "-fps_mode", "passthrough", "-q:v", "2", tmp + "f%05d.jpg"], check=True)
    have = len(os.listdir(tmp)); N = round(d * 30); lines = []
    for j in range(N):
        k = min(have, max(1, 1 + round(src_time(j / N, d) * fps)))
        lines.append(f"file '{tmp}f{k:05d}.jpg'\nduration {1/30:.6f}\n")
    lines.append(f"file '{tmp}f{k:05d}.jpg'\n")
    open(tmp + "list.txt", "w").write("".join(lines))
    out = D + f"r{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", tmp + "list.txt",
                    "-vf", "fps=30," + look(p), "-frames:v", str(N), "-an", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out], check=True)
    shutil.rmtree(tmp)
    parts.append(out); ramped.append((round(a, 2), round(d, 2), p["clip"], int(fps)))
open(D + "list_ramp.txt", "w").write("".join(f"file '{x}'\n" for x in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", D + "list_ramp.txt", "-c", "copy", D + "base_ramp.mp4"], check=True)
json.dump(ramped, open(D + "ramped.json", "w"))
print(KEY, "ramped shots:", len(ramped))
for r in ramped: print("  at %.2f s, %.2f s long, %s (%d fps source)" % r)
