"""Composite the animated type cards (anim/<id>.mov, alpha RLE) over a base film, burn captions, write film6.
The cards carry their own entrance and exit motion, so no generic punch or fade is added to them.
The logo and opening cards stay static. Usage: PACE=... python3 comp_motion.py Track_Name"""
import subprocess, sys, os, json
TRACK = sys.argv[1]; PACE = os.environ.get("PACE", "paced"); KEY = f"{TRACK}_{PACE}"
S = "/tmp/claude-0/s/025992563181/scratchpad/"
AUD = {"Happy_Times": "happy", "Proud_of_You": "proud"}[TRACK]
MIX = S + f"music/mixes/PTC_v8_music_{AUD}.mp3"; BASE = os.environ.get("BASE_FILE", f"build2/{KEY}/base.mp4")
TOTAL = 88.05
C = [("open", 0, 1.6), ("tenyears", 2.31, 4.96), ("canada", 6.83, 9.48), ("four", 30.62, 36.32), ("reach", 38.78, 42.28),
     ("lagos", 42.99, 46.04), ("program1", 47.25, 49.75), ("program2", 49.75, 52.80), ("learn", 66.77, 67.45), ("grow", 67.45, 68.50),
     ("havefun", 69.51, 70.66), ("walls", 71.25, 73.30), ("promise", 78.25, 80.70), ("logo", 85.20, TOTAL)]
ins = ["-i", BASE, "-i", MIX]; flt = ""; last = "0:v"
for j, (k, a, b) in enumerate(C):
    src = f"{j+2}:v"
    if os.path.exists(f"anim/{k}.mov"):
        ins += ["-i", f"anim/{k}.mov"]
        flt += f"[{src}]format=rgba,setpts=PTS+{a:.3f}/TB[k{j}];"
    else:
        d = b - a
        ins += ["-loop", "1", "-framerate", "30", "-t", f"{d:.3f}", "-i", f"cards2/{k}.png"]
        fade = f"fade=t=in:st=0:d=0.22:alpha=1,fade=t=out:st={max(0.1, d-0.22):.3f}:d=0.22:alpha=1"
        flt += f"[{src}]format=rgba,{fade},setpts=PTS+{a:.3f}/TB[k{j}];"
    flt += f"[{last}][k{j}]overlay=x='(W-w)/2':y='(H-h)/2':eof_action=pass:shortest=0:format=auto[v{j}];"
    last = f"v{j}"
flt += f"[{last}]ass=captions.ass:fontsdir={S}umoja/fonts,format=yuv420p[vout]"
out = S + f"film/out/PTC_{os.environ.get('TAG', 'film6')}_{KEY}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", flt, "-map", "[vout]", "-map", "1:a",
    "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-threads", "4", "-c:a", "aac", "-b:a", "192k", "-t", str(TOTAL),
    "-movflags", "+faststart", out], check=True)
print("wrote", out)
