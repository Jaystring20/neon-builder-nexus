#!/usr/bin/env python3
"""Generate lines in a cloned voice, try several seeds, keep the one whose words are right.

usage: python clone_lines.py spec.json

spec.json
{
  "ref": "ref.wav",              # voice sample, from make_reference.sh
  "out": "lines",                # output folder
  "speed": 1.06,                 # tempo to match the person's natural pace (measure it, see SKILL.md)
  "min_match": 0.92,             # stop trying seeds once the words match this well
  "lines": [
    {"name": "C1", "text": "One sentence.", "ex": 0.7, "cfg": 0.3, "seeds": [7, 8, 9]},
    {"name": "C5", "parts": ["First phrase.", "Second phrase."], "gap": 0.3, "ex": 0.8, "cfg": 0.3},
    {"name": "C6", "text": "From Kitchener to Laygus.", "expect": "From Kitchener to Lagos."}   # respell a name to force a pronunciation; "expect" is what the check should hear
  ]
}
Writes out/NAME.wav (trimmed, sped up) and out/report.json (seed, score, what the speech check heard).
Every line is checked: words (faster-whisper) and the Perth watermark. Nothing is silently accepted.
"""
import sys, os, re, json, subprocess, difflib
import numpy as np, torch, torchaudio as ta, librosa, perth
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

NUMS = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven",
        "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "15": "fifteen", "20": "twenty",
        "30": "thirty", "40": "forty", "50": "fifty", "100": "hundred"}

def norm(t):
    t = t.lower().replace("-", " ")
    t = re.sub(r"[^a-z0-9' ]", " ", t)
    t = re.sub(r"isation", "ization", t); t = re.sub(r"programme", "program", t)
    t = re.sub(r"organis", "organiz", t); t = re.sub(r"\bfushion\b", "fusion", t)
    return [NUMS.get(w, w) for w in t.split()]

def ffmpeg_pcm(path, extra=()):
    cmd = ["ffmpeg", "-v", "error", "-i", path, *extra, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)

def trim(src, dst, speed):
    # gentle trim: keep the soft first consonant, a little tail. atempo keeps pitch.
    chain = (f"atempo={speed}," if speed != 1 else "") + \
        "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.08,areverse," \
        "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.15,areverse"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", chain, "-ar", "24000", dst], check=True)

def main(spec_path):
    spec = json.load(open(spec_path)); out = spec.get("out", "lines"); os.makedirs(out, exist_ok=True)
    speed, need = spec.get("speed", 1.06), spec.get("min_match", 0.92)
    model = ChatterboxTTS.from_pretrained(device="cpu")
    asr = WhisperModel("small.en", device="cpu", compute_type="int8")
    wm = perth.PerthImplicitWatermarker(); report = {}
    for L in spec["lines"]:
        parts = L.get("parts") or [L["text"]]; expected = L.get("expect") or " ".join(parts); best = None   # "expect" = the correct spelling when "text" is a phonetic respelling
        for seed in L.get("seeds", [7, 8, 9]):
            segs = []
            for i, t in enumerate(parts):
                torch.manual_seed(seed + i)
                segs.append(model.generate(t, audio_prompt_path=spec["ref"], exaggeration=L.get("ex", 0.6), cfg_weight=L.get("cfg", 0.35)))
                if i < len(parts) - 1: segs.append(torch.zeros(1, int(L.get("gap", 0.3) * model.sr)))
            raw = f"{out}/{L['name']}_s{seed}_raw.wav"; fin = f"{out}/{L['name']}_s{seed}.wav"
            ta.save(raw, torch.cat(segs, dim=1), model.sr); trim(raw, fin, speed)
            pcm = np.concatenate([np.zeros(8000, np.float32), ffmpeg_pcm(fin)])  # lead-in so the first word is not dropped by the checker
            heard = " ".join(s.text.strip() for s in asr.transcribe(pcm)[0])
            score = difflib.SequenceMatcher(None, norm(expected), norm(heard)).ratio()
            a, sr = librosa.load(fin, sr=None); mark = float(wm.get_watermark(a, sample_rate=sr))
            print(f"{L['name']} seed {seed}: match {score:.2f} watermark {mark:.1f} | {heard}", flush=True)
            if best is None or score > best["score"]: best = dict(seed=seed, score=round(score, 3), heard=heard, watermark=round(mark, 2), file=fin, secs=round(len(a) / sr, 2))
            if score >= need: break
        os.replace(best["file"], f"{out}/{L['name']}.wav"); best["file"] = f"{out}/{L['name']}.wav"; report[L["name"]] = best
        for f in os.listdir(out):
            if f.startswith(L["name"] + "_s"): os.remove(f"{out}/{f}")
        if best["score"] < need: print(f"WARNING {L['name']}: best match {best['score']} < {need}. Listen, or reword and retry.")
    json.dump(report, open(f"{out}/report.json", "w"), indent=1); print("report:", f"{out}/report.json")

if __name__ == "__main__":
    main(sys.argv[1])
