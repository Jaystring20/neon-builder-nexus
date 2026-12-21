#!/usr/bin/env python3
"""Lay real recordings, cloned lines and room sound on one timeline: one voice-over file plus a cue sheet.

usage: python assemble.py plan.json
{
  "out": "vo.wav", "max_seconds": 120, "end_hold": 4.0, "target_lufs": -16,
  "room": {"rt60": 0.22, "wet": 0.16, "wet_real": 0.05},
  "room_tone": {"src": "original.wav", "start": 0.1, "end": 1.2, "level_dbfs": -58},
  "tail_real": 0.12, "bus": true,   # per segment: "speed": 1.12, "tighten": 0.3 (see segment_filters)
  "segments": [
    {"beat": "1 Credibility", "mood": "confident", "kind": "clone", "label": "C1", "src": "lines/C1.wav", "gap": 2.8},
    {"beat": "3 What we are", "mood": "assured", "kind": "real", "label": "...", "src": "real.wav", "start": 64.4, "end": 69.3, "gap": 0.8},
    {"beat": "6", "kind": "room", "label": "chant", "src": "room.wav", "start": 12.4, "end": 14.05, "gap": 0.35, "lufs": -20}
  ]
}
gap = silence BEFORE the segment, in seconds. Use an even rhythm: about 0.8 s between beats, 0.4 s inside a beat.
Cut real clips on the first real word, never on a connector ("And that's why", "So") that points back at
something the film no longer says.

Smoothing (what makes mixed real and cloned lines sound like one take; all optional, off by default):
  "room"      the same small room on every segment, so clones do not sound drier than real clips. Real clips already hold
              their own room, so give them far less ("wet_real") than the dry clones ("wet")
  "room_tone" a quiet stretch of the person's own (uncleaned) room, turned into steady noise under the whole
              voice-over, so pauses are never digital silence (the pop-in, pop-out you hear without it)
  "tail_real" let real clips decay naturally instead of cutting on the last word. A segment can set its own
              "tail": keep start/end plus the tail clear of the NEXT word in the source, or a stray syllable leaks in
  "bus"       true = gentle glue (low cut, small mud cut, presence lift, limiter); or a string of
              ffmpeg filters ending in a comma to use your own

Writes out (wav), a cue sheet (out.cues.json) and prints the time, kind, mood and label of every segment.
ALWAYS re-transcribe the finished file: processing can damage a soft word ending.
"""
import sys, json, subprocess, numpy as np
SR = 48000
# No compressor by default: tested on a real film, a 2:1 compressor made the soft last word of the final line
# unrecognisable. Compress later, on the finished mix with the music, if at all.
BUS = ("highpass=f=70,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=1.5,"
       "alimiter=limit=0.9:level=0,")

def load(path, start=None, end=None, lufs=-18, af=None, tail=0.0, pre=None):
    if tail and end is not None: end = end + tail
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", str(start), "-to", str(end)] if start is not None else []) + ["-i", path]
    flt = ",".join(x for x in [pre, af, f"loudnorm=I={lufs}:TP=-2:LRA=9"] if x)
    cmd += ["-af", flt, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    n = int(0.02 * SR); a[:n] *= np.linspace(0, 1, n, dtype=np.float32)
    m = int(max(0.02, tail * 0.9) * SR); a[-m:] *= np.linspace(1, 0, m, dtype=np.float32)  # no clicks; natural decay on real clips
    return a

def segment_filters(s):
    """"tighten": 0.3  caps every pause inside the clip at 0.3 s (a list read with long gaps becomes a quick list). "tighten_db": -34
    is the level below which counts as a pause; measure the pauses first, breaths and room noise in a cleaned recording sit around -40 to -50 dB RMS.
    "speed": 1.12  speeds the line up with pitch kept. Keep real voices under ~1.1 and clones under ~1.18, then listen."""
    f = []
    if s.get("tighten"):
        f.append(f"silenceremove=stop_periods=-1:stop_duration={s['tighten'] + 0.15}:stop_threshold={s.get('tighten_db', -34)}dB:stop_silence={s['tighten']}")
    if s.get("speed"): f.append(f"atempo={s['speed']}")
    return ",".join(f) or None

def join_pieces(s, a_full):
    """s["pieces"] = [[start, end], ...] in source seconds inside the segment's [start, end]; joined with "piece_gap" s of silence."""
    base = s["start"]; out = []; fade = int(0.015 * SR); gap = np.zeros(int(s.get("piece_gap", 0.25) * SR), np.float32)
    for i, (a0, a1) in enumerate(s["pieces"]):
        c = a_full[int((a0 - base) * SR):int((a1 - base) * SR)].copy()
        c[:fade] *= np.linspace(0, 1, fade, dtype=np.float32); c[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        out.append(c)
        if i < len(s["pieces"]) - 1: out.append(gap)
    return np.concatenate(out)

def room_ir(rt60, seed=3):
    rng = np.random.default_rng(seed); n = int(rt60 * 1.6 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-6.91 * t / rt60); ir[0] = 0
    ir -= np.convolve(ir, np.ones(40) / 40, mode="same")  # take out the low mud
    return (ir / np.sqrt((ir ** 2).sum())).astype(np.float32)

def add_room(a, ir, wet):
    pad = np.concatenate([a, np.zeros(len(ir), np.float32)]); n = len(pad) + len(ir)
    wetsig = np.fft.irfft(np.fft.rfft(pad, n) * np.fft.rfft(ir, n), n)[:len(pad)].astype(np.float32)
    return pad + wet * wetsig

def room_tone(src, start, end, total, level_dbfs):
    """Steady noise with the spectrum of a quiet stretch of the person's real room."""
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-to", str(end), "-i", src, "-ar", str(SR),
                                      "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)), 8192))
    spec = np.convolve(spec, np.ones(9) / 9, mode="same"); spec[:60] *= np.linspace(0, 1, 60)  # no rumble
    rng = np.random.default_rng(5); n = int(total * SR) + 8192
    noise = np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) * np.interp(np.fft.rfftfreq(n, 1 / SR), np.fft.rfftfreq(8192, 1 / SR), spec), n)[:int(total * SR) + 1]
    return (noise / (np.sqrt((noise ** 2).mean()) + 1e-12) * 10 ** (level_dbfs / 20)).astype(np.float32)

def normalize_linear(raw, out, pre, target, tp=-1.5, lra=11):
    """Two-pass loudness with ONE fixed gain. A one-pass loudnorm sees a near-silent opening (room sound only),
    boosts the gain hugely, then pulls it down when the voice arrives: an audible whoosh of noise at the start."""
    import re
    base = ["ffmpeg", "-hide_banner", "-v", "info", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af"]
    p1 = subprocess.run(base + [pre + f"loudnorm=I={target}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1, re.S).group(0))
    ln = (f"loudnorm=I={target}:TP={tp}:LRA={lra}:measured_I={m['input_i']}:measured_LRA={m['input_lra']}:"
          f"measured_TP={m['input_tp']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(base + [pre + ln, "-ar", str(SR), out, "-y"], check=True, capture_output=True)

def main(plan_path):
    P = json.load(open(plan_path)); t = 0.0; parts = []; cues = []
    ir = room_ir(P["room"]["rt60"]) if P.get("room") else None
    for s in P["segments"]:
        t += s.get("gap", 0.5)
        is_room = s["kind"] == "room"
        a = load(s["src"], s.get("start"), s.get("end"), s.get("lufs", -20 if is_room else -18),
                 "highpass=f=90,lowpass=f=11000,dynaudnorm=f=150:g=11:p=0.9:m=6" if is_room else None,
                 tail=s.get("tail", P.get("tail_real", 0.0)) if s["kind"] == "real" else 0.0,
                 pre=segment_filters(s))
        if s.get("pieces"):
            # a real clip with long pauses inside it (a list read slowly): keep the words, shorten the pauses.
            # Cut by the person's own word times (level-based pause detection fails: breaths and room noise sit in the gaps).
            a = join_pieces(s, a_full=a)
        if ir is not None and not is_room:
            a = add_room(a, ir, P["room"].get("wet_real", P["room"]["wet"]) if s["kind"] == "real" else P["room"]["wet"])
        parts.append((t, a)); d = len(a) / SR
        cues.append(dict(beat=s.get("beat", ""), mood=s.get("mood", ""), kind=s["kind"], label=s["label"], start=round(t, 2), end=round(t + d, 2)))
        t += d
    total = t + P.get("end_hold", 3.0)
    out = np.zeros(int(total * SR) + 1, np.float32)
    for st, a in parts:
        i = int(st * SR); a = a[:max(0, len(out) - i)]; out[i:i + len(a)] += a
    if P.get("room_tone"):
        rt = P["room_tone"]; out += room_tone(rt["src"], rt["start"], rt["end"], total, rt.get("level_dbfs", -58))[:len(out)]
    bus = P["bus"] if isinstance(P.get("bus"), str) else (BUS if P.get("bus") else "")
    raw = P["out"] + ".f32"; out.astype("<f4").tofile(raw)
    normalize_linear(raw, P["out"], bus, P.get("target_lufs", -16))
    json.dump(dict(total=round(total, 2), cues=cues), open(P["out"] + ".cues.json", "w"), indent=1)
    for c in cues: print(f"{c['start']:7.2f}-{c['end']:7.2f}  {c['beat']:<16} {c['kind']:<5} {c['mood']:<16} {c['label']}")
    print("TOTAL", round(total, 2), "s")
    if total > P.get("max_seconds", 1e9): print(f"WARNING: {total:.1f}s is over the {P['max_seconds']}s limit")

if __name__ == "__main__":
    main(sys.argv[1])
