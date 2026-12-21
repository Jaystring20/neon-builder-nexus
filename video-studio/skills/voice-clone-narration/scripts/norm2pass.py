#!/usr/bin/env python3
"""Two-pass fixed-gain loudness for a finished file (no start-of-file pumping).
usage: norm2pass.py in.wav out.(wav|mp3) [target_lufs=-16] [true_peak=-1.5]"""
import sys, json, re, subprocess
src, out = sys.argv[1], sys.argv[2]; target = float(sys.argv[3]) if len(sys.argv) > 3 else -16.0; tp = float(sys.argv[4]) if len(sys.argv) > 4 else -1.5
p1 = subprocess.run(["ffmpeg", "-hide_banner", "-v", "info", "-i", src, "-af", f"loudnorm=I={target}:TP={tp}:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1, re.S).group(0))
ln = f"loudnorm=I={target}:TP={tp}:LRA=11:measured_I={m['input_i']}:measured_LRA={m['input_lra']}:measured_TP={m['input_tp']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
codec = ["-c:a", "libmp3lame", "-b:a", "192k"] if out.endswith(".mp3") else []
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", ln, "-ar", "48000", *codec, out], check=True)
print("normalised", src, "->", out, "(measured %.1f LUFS, gain %+.1f dB)" % (float(m["input_i"]), float(m["target_offset"]) + target - float(m["input_i"])))
