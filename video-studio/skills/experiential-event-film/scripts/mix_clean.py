"""Clean music bed + voice-over mix. No end swell. After the last word the music ducks back up slightly,
then its brightness is rolled off and it fades out over ~2.6 s, so the track's bright wash cannot hiss at the end.
usage: mix_clean.py fitted_track.wav voiceover.wav out.wav VO_END TOTAL"""
import sys, numpy as np, soundfile as sf, subprocess
trk, vo_p, out, VE, T = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
SR = 48000
def mono(p):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).astype(np.float64)
N = int(T * SR)
m = mono(trk)[:N]; m = np.pad(m, (0, N - len(m)))
v = mono(vo_p)[:N]; v = np.pad(v, (0, N - len(v)))
# voice envelope drives ducking (60 ms smoothing)
k = np.ones(int(0.06 * SR)) / int(0.06 * SR)
env = np.sqrt(np.convolve(v ** 2, k, mode="same")); env = env / (env.max() + 1e-9)
duck = 1 - 0.62 * np.clip(env * 6, 0, 1)                 # music sits lower under speech
# a one-pole low-pass that becomes active after the last word (no hiss tail)
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y
tail = lowpass(lowpass(lowpass(m, 2600), 2600), 2600)   # three poles: the bright wash cannot hiss at the end
t = np.arange(N) / SR
blend = np.clip((t - VE) / 0.5, 0, 1)                    # ramp to the dark version over 0.8 s after the last word
fade = np.clip((T - t) / 2.2, 0, 1); fade = 0.5 - 0.5 * np.cos(np.pi * fade)  # smooth 2.6 s fade-out ending at T
music = (m * (1 - blend) + tail * blend) * duck * fade * 10 ** (-9 / 20)
mix = v * 0.98 + music
mix = mix / max(1.0, np.abs(mix).max() / 0.97)
sf.write(out, mix.astype(np.float32), SR, subtype="PCM_24")
print("wrote", out, "| peak %.2f dBFS" % (20 * np.log10(np.abs(mix).max())))
