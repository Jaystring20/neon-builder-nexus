"""Grade, transitions and finishing for the PTC base film (footage only; cards and captions go on top later).
1. Colour grade (fx/grade.txt): warm highlights, lifted blacks, softened top end.
2. Transitions on measured cuts: whip (horizontal slide + directional blur, 3 frames each side) through the
   energetic stretch, and a warm light leak on the cuts nearest each section change. Hard cuts stay elsewhere,
   so the calm opening contrasts with the build.
3. Finishing: light vignette and fine temporal grain.
Usage: PACE=... python3 finish.py Track_Name   -> build2/<KEY>/base_fx.mp4"""
import json, os, subprocess, sys
TRACK = sys.argv[1]; PACE = os.environ.get("PACE", "paced"); KEY = f"{TRACK}_{PACE}"
CUES = {"Proud_of_You": "sfx/po_cues.json", "Happy_Times": "sfx/ht_cues.json"}[TRACK]
BASE = os.environ.get("BASE_IN", f"build2/{KEY}/base.mp4"); OUT = os.environ.get("FX_OUT", f"build2/{KEY}/base_fx.mp4")
GRADE = open("fx/grade.txt").read().strip()
CARDS = [(0, 1.6), (2.31, 4.96), (6.83, 9.48), (30.62, 36.32), (38.78, 42.28), (42.99, 46.04), (47.25, 52.80),
         (66.77, 68.50), (69.51, 70.66), (71.25, 73.30), (78.25, 80.70), (85.20, 88.05)]
SECTIONS = [24.94, 54.81, 59.25, 72.45, 80.60]   # voice-over section starts
cuts = []
for c in json.load(open(CUES))["cuts_measured"]:
    if cuts and c - cuts[-1] < 0.15: continue
    cuts.append(c)
free = lambda c: all(not (a - 0.15 <= c <= b + 0.15) for a, b in CARDS)
cuts = [c for c in cuts if free(c)]
flash = sorted({min(cuts, key=lambda c: abs(c - s)) for s in SECTIONS if min(abs(c - s) for c in cuts) <= 1.0})
whip = [c for c in cuts if 56 <= c <= 84 and c not in flash]
D = 0.1  # seconds each side of the cut
xs = "+".join(f"between(t,{c-D:.3f},{c:.3f})*(-110*(1+(t-{c:.3f})/{D}))+between(t,{c:.3f},{c+D:.3f})*(110*(1-(t-{c:.3f})/{D}))" for c in whip)
en = "+".join(f"between(t,{c-D:.3f},{c+D:.3f})" for c in whip)
ins = ["-i", BASE]
flt = f"[0:v]{GRADE},split[m][w];"
flt += f"[w]scale=2150:1210,crop=1920:1080:x='115+{xs}':y=65,gblur=sigma=22:sigmaV=0.6[wh];"
flt += f"[m][wh]overlay=enable='{en}'[t0];"
last = "t0"
for i, c in enumerate(flash):
    ins += ["-i", "fx/leak.mov"]
    flt += f"[{i+1}:v]format=rgba,setpts=PTS+{c-0.267:.3f}/TB[l{i}];[{last}][l{i}]overlay=eof_action=pass:shortest=0[t{i+1}];"
    last = f"t{i+1}"
flt += f"[{last}]vignette=angle=PI/5.5,noise=c0s=7:c0f=t,format=yuv420p[out]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", flt, "-map", "[out]", "-an",
                "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-threads", "4", OUT], check=True)
json.dump({"whip": whip, "flash": flash}, open(f"build2/{KEY}/fx_cuts.json", "w"))
print(KEY, "whips", len(whip), [round(c, 2) for c in whip], "| leaks", [round(c, 2) for c in flash])
