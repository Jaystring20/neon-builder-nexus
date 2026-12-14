"""Speaker focus: keep the main speaker at full level and pull the room down between their words.
DeepFilterNet removes noise, not other people talking; this handles the chatter.
words: list of [word, start, end] in SOURCE seconds (faster-whisper word_timestamps=True).
x: float32 array (n, channels) decoded from the source starting at ss seconds.
"""
import numpy as np

def focus(x, words, ss, sr=48000, floor_db=-18.0, pre=0.12, post=0.20, smooth=0.06):
    n = len(x)
    g = np.full(n, 10 ** (floor_db / 20), np.float32)
    for _, s, e in words:
        i, j = max(int((s - pre - ss) * sr), 0), min(int((e + post - ss) * sr), n)
        if j > i:
            g[i:j] = 1.0
    k = np.hanning(max(int(smooth * sr), 3)); k /= k.sum()
    g = np.convolve(g, k, mode="same").astype(np.float32)
    return x * (g[:, None] if x.ndim == 2 else g)
