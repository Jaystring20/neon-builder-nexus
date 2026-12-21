# usage: vowel.py file.wav [more]   Measures the first vowel of the word after "to": ay (F2 high and rising) vs ah (F2 low)
import sys, glob, subprocess, parselmouth, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
for f in sys.argv[1:]:
    pcm = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s, _ = m.transcribe(np.concatenate([np.zeros(8000,np.float32),pcm]), word_timestamps=True, beam_size=5)
    ws = [w for t in s for w in t.words]; heard = " ".join(w.word.strip() for w in ws)
    i = next((k for k, w in enumerate(ws) if w.word.strip().lower() == "to"), None)
    if i is None or i + 1 >= len(ws): print(f, "| heard:", heard, "| word not found"); continue
    w = ws[i + 1]; snd = parselmouth.Sound(f); fm = snd.to_formant_burg(max_number_of_formants=5, maximum_formant=5000)
    t0, t1 = w.start - 0.5, w.end - 0.5; d = t1 - t0
    pts = [t0 + d * q for q in (0.2, 0.35, 0.5, 0.65)]
    f1 = [fm.get_value_at_time(1, p) for p in pts]; f2 = [fm.get_value_at_time(2, p) for p in pts]
    print(f"{f.split('/')[-1]:<18} heard '{w.word.strip()}' ({d:.2f}s) | F2 over the first part of the word: " + " > ".join("%4.0f" % v for v in f2) + " Hz | F1: " + " > ".join("%3.0f" % v for v in f1))
