#!/usr/bin/env python3
"""Cut a music track to a film's length the way an editor does, so its own ending lands on the end card.
usage: fit_music.py track.mp3 out.wav END_TARGET_SECONDS TOTAL_SECONDS
- finds the beats and where the track's last strong bar ends (L)
- removes k whole bars from the middle (keeping the intro and the ending) so L moves close to END_TARGET
- joins on the beat with a short crossfade, then stretches the tempo slightly (kept under 6%) to land exactly
"""
import sys, subprocess, json, numpy as np, librosa, warnings
warnings.filterwarnings("ignore")
src, out, E, T = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
y, sr = librosa.load(src, sr=22050, mono=True); dur = len(y) / sr
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, tightness=120); tempo = float(np.atleast_1d(tempo)[0]); bt = librosa.frames_to_time(beats, sr=sr)
bar = 4 * 60 / tempo
hop = int(sr * 0.25); r = np.array([20 * np.log10(np.sqrt((y[k:k + hop] ** 2).mean()) + 1e-9) for k in range(0, len(y) - hop, hop)])
L = (np.where(r > r.max() - 12)[0][-1] + 1) * 0.25          # end of the last strong bar
A = float(bt[np.argmin(np.abs(bt - (L - 14)))])             # start of the final section, on a beat
best = None
for k in range(0, 40):
    tcut = A - k * bar; Lp = L - k * bar
    if tcut < 18 and k > 0: break
    s = Lp / E
    if 0.94 <= s <= 1.06 and (best is None or abs(s - 1) < abs(best[1] - 1)): best = (k, s, tcut)
if best is None: sys.exit(f"no fit: L={L:.1f}s bar={bar:.2f}s, try another track or end target")
k, s, tcut = best
print(f"tempo {tempo:.1f} BPM | last strong bar ends {L:.1f}s | remove {k} bars ({k*bar:.1f}s) at {tcut:.1f}-{A:.1f}s | tempo change {100*(1/s-1):+.1f}% ")
f = (f"[0:a]atrim=0:{tcut:.3f},asetpts=PTS-STARTPTS[a];[0:a]atrim={A:.3f},asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=0.30:c1=tri:c2=tri,atempo={s:.5f},atrim=0:{T}"
     if k > 0 else f"[0:a]atempo={s:.5f},atrim=0:{T}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", f + "[o]" if k > 0 else f.replace("[0:a]", "[0:a]", 1) + "[o]", "-map", "[o]", "-ar", "48000", out], check=True)
print("wrote", out)
