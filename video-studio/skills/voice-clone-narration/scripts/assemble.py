#!/usr/bin/env python3
"""Lay real recordings, cloned lines and room sound on one timeline: one voice-over file plus a cue sheet.

usage: python assemble.py plan.json
{
  "out": "vo.wav", "max_seconds": 120, "end_hold": 4.0, "target_lufs": -16,
  "segments": [
    {"beat": "1 Credibility", "mood": "confident", "kind": "clone", "label": "C1", "src": "lines/C1.wav", "gap": 2.8},
    {"beat": "3 What we are", "mood": "assured", "kind": "real", "label": "...", "src": "real.wav", "start": 64.4, "end": 69.3, "gap": 0.9},
    {"beat": "6", "kind": "room", "label": "chant", "src": "room.wav", "start": 12.4, "end": 14.05, "gap": 0.35, "lufs": -20}
  ]
}
gap = silence BEFORE the segment, in seconds. Cut real clips on the first real word, never on a connector
("And that's why", "So") that points back at something the film no longer says.
Writes out (wav), a cue sheet (out.cues.json) and prints the time, kind, mood and label of every segment.
"""
import sys, json, subprocess, numpy as np
SR = 48000

def load(path, start=None, end=None, lufs=-18, af=None):
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", str(start), "-to", str(end)] if start is not None else []) + ["-i", path]
    flt = ",".join(x for x in [af, f"loudnorm=I={lufs}:TP=-2:LRA=9"] if x)
    cmd += ["-af", flt, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    n = int(0.02 * SR); r = np.linspace(0, 1, n, dtype=np.float32); a[:n] *= r; a[-n:] *= r[::-1]  # 20 ms fades: no clicks
    return a

def main(plan_path):
    P = json.load(open(plan_path)); t = 0.0; parts = []; cues = []
    for s in P["segments"]:
        t += s.get("gap", 0.5)
        room = s["kind"] == "room"
        a = load(s["src"], s.get("start"), s.get("end"), s.get("lufs", -20 if room else -18),
                 "highpass=f=90,lowpass=f=11000,dynaudnorm=f=150:g=11:p=0.9:m=6" if room else None)
        parts.append((t, a)); d = len(a) / SR
        cues.append(dict(beat=s.get("beat", ""), mood=s.get("mood", ""), kind=s["kind"], label=s["label"], start=round(t, 2), end=round(t + d, 2)))
        t += d
    total = t + P.get("end_hold", 3.0)
    out = np.zeros(int(total * SR) + 1, np.float32)
    for st, a in parts: out[int(st * SR):int(st * SR) + len(a)] += a
    raw = P["out"] + ".f32"; out.astype("<f4").tofile(raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af",
                    f"loudnorm=I={P.get('target_lufs', -16)}:TP=-1.5:LRA=11", "-ar", str(SR), P["out"]], check=True)
    json.dump(dict(total=round(total, 2), cues=cues), open(P["out"] + ".cues.json", "w"), indent=1)
    for c in cues: print(f"{c['start']:7.2f}-{c['end']:7.2f}  {c['beat']:<16} {c['kind']:<5} {c['mood']:<16} {c['label']}")
    print("TOTAL", round(total, 2), "s")
    if total > P.get("max_seconds", 1e9): print(f"WARNING: {total:.1f}s is over the {P['max_seconds']}s limit")

if __name__ == "__main__":
    main(sys.argv[1])
