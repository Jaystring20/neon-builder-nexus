"""Pacing presets: how long shots run, by the energy of the line they sit under.
Our own table, written for this film. Pick one per film; lengths are seconds per shot before beat-snapping.
Energy comes from the voice-over's mood label (see ENERGY)."""
PRESETS = {
    #            calm  warm  driving  peak   (target shot length in s)
    "calm":      dict(calm=3.6, warm=3.1, driving=2.7, peak=2.3),
    "measured":  dict(calm=3.2, warm=2.7, driving=2.3, peak=1.9),
    "paced":     dict(calm=2.8, warm=2.4, driving=1.9, peak=1.6),
    "energetic": dict(calm=2.4, warm=2.0, driving=1.6, peak=1.3),
    "jumpy":     dict(calm=2.0, warm=1.6, driving=1.2, peak=0.9),
}
ENERGY = {  # voice-over mood label -> energy class
    "reflective": "calm", "warm, steady": "warm", "warm close": "warm", "warm, proud": "warm", "assured": "warm",
    "confident": "driving", "confident, quick": "driving", "punchy": "driving", "energetic, story": "driving",
    "conviction": "peak", "uplifting": "peak",
}
MIN_SHOT = 0.8  # never cut faster than this, whatever the preset

def target_len(mood, preset):
    cls = ENERGY.get(mood, "warm")
    return max(MIN_SHOT, PRESETS[preset][cls])
