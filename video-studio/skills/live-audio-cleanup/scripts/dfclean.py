#!/usr/bin/env python3
"""Speech enhancement with DeepFilterNet3. Usage: dfclean.py IN_MEDIA OUT.wav
Writes 48 kHz mono. Weights: safetensors copy from Hugging Face (fal/DeepFilterNet3),
because the default download from github.com is often blocked in cloud sessions.
Model folder: $DFN3_DIR (default ~/.audio-clean/DeepFilterNet3) holding config.ini + model.safetensors.
"""
import os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import torchaudio  # noqa: F401
except ImportError:
    # DeepFilterNet imports torchaudio only for file I/O we do not use; a stand-in is enough.
    sys.path.insert(0, os.path.join(HERE, "torchaudio_shim"))
import numpy as np, torch
from safetensors.torch import load_file
from df.enhance import init_df, enhance

MD = os.path.expanduser(os.environ.get("DFN3_DIR", "~/.audio-clean/DeepFilterNet3"))
model, st, _ = init_df(MD, log_level="ERROR", epoch="none", log_file=None)
missing, unexpected = model.load_state_dict(load_file(os.path.join(MD, "model.safetensors")), strict=False)
if missing or unexpected:
    sys.exit(f"weights do not match the model: {len(missing)} missing, {len(unexpected)} unexpected")
model.eval()

src, dst = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", src, "-vn", "-ac", "1",
                      "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio = torch.from_numpy(np.frombuffer(raw, np.float32).copy())[None]
with torch.no_grad():
    out = enhance(model, st, audio, atten_lim_db=None)[0].numpy().astype(np.float32)
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "f32le", "-ar", "48000",
                "-ac", "1", "-i", "-", dst], input=out.tobytes(), check=True)
print("done", dst, round(len(out) / 48000, 2), "s")
