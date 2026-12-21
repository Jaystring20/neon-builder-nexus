#!/usr/bin/env python3
"""Detect the Perth watermark Chatterbox puts in every line it makes.
usage: check_watermark.py file.wav [more files]   -> 1.0 = marked as cloned, 0.0 = not marked."""
import sys, librosa, perth
wm = perth.PerthImplicitWatermarker()
for p in sys.argv[1:]:
    a, sr = librosa.load(p, sr=None)
    print(p, round(float(wm.get_watermark(a, sample_rate=sr)), 3))
