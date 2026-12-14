---
name: live-audio-cleanup
description: "Clean and blend audio from live event, workshop and classroom recordings so the person speaking stands out: DeepFilterNet3 speech enhancement, speaker focus from word timings, Demucs voice and music separation, a continuous music bed, voice-over blending and loudness. Use when room recordings sound noisy, other people talk over the speaker, a narration has music baked in, or several voices and a music bed must sit together smoothly."
---

# Live audio cleanup

Built on a client event film (a leadership training simulation, recorded in a busy room). Each tool below was used in that edit and checked by measuring levels and re-transcribing the result.

## Setup (once per machine)

Scripts live in this skill's `scripts/` folder. Call that folder `$SKILL` below (the folder containing this SKILL.md).

1. Run `bash $SKILL/scripts/setup.sh`. It creates `~/.audio-clean` (a Python venv) with torch, DeepFilterNet, Demucs and faster-whisper, and downloads the DeepFilterNet3 weights from Hugging Face. It needs python3, ffmpeg, curl and access to PyPI and huggingface.co.
2. Run the scripts with that venv: `~/.audio-clean/bin/python $SKILL/scripts/dfclean.py in.mp4 out.wav`.
3. If the install is not possible (no network, no Python packages allowed, for example in some chat sandboxes), use the **ffmpeg-only fallback** at the end. It is weaker but still helps.

## The models and what each one is for

| Model | Job | Install and weights |
|---|---|---|
| **DeepFilterNet3** (MIT/Apache) | Speech enhancement: strips hum, scraping, hall echo and general room noise from each live clip. Keeps every voice, so it does not remove other people talking. | `pip install deepfilternet safetensors` plus torch. Weights: `huggingface.co/fal/DeepFilterNet3` (`config.ini`, `model.safetensors`). The default weights download is on github.com, which cloud sessions often block. Use the safetensors copy rather than pickle checkpoints from unknown mirrors. |
| **Speaker focus** (`scripts/focus.py`) | Handles the chatter that DeepFilterNet keeps. Full level while the main speaker talks, room down about 18 dB between their words, using the transcript word times. | numpy only. |
| **Demucs htdemucs** | `--two-stems vocals` splits a narration that has music baked in into `vocals.wav` and `no_vocals.wav`, so the voice can be placed freely and the music rebuilt as a bed. | `pip install demucs` (weights from its own CDN). |
| **faster-whisper** `small.en` / `medium.en` | Word timestamps: cut points, captions, speaker focus windows, and a check that no clip cuts a word. | Installed by `setup.sh`. Feed raw f32le 16 kHz audio if PyAV fails on a file. |

## Procedure

1. **Clean every live source once**, into a parallel folder (never overwrite originals):
   `~/.audio-clean/bin/python -I $SKILL/scripts/dfclean.py live/clip.mp4 live_clean/clip.wav`
   (Set `DFN3_DIR` if the weights are somewhere other than `~/.audio-clean/DeepFilterNet3`.)
   This takes about 7 s for 50 s of audio on CPU. If torchaudio is missing or its version does not match torch, the script falls back to `scripts/torchaudio_shim`; DeepFilterNet only imports torchaudio for file input and output, which the script does itself.
2. **Transcribe each speaking clip** with word timestamps and save `[word, start, end]` lists.
3. **Decode from the clean file** with the same timings as the original, then apply `focus(x, words, ss)` from `$SKILL/scripts/focus.py` to clips with one main speaker: testimonials, the facilitator and interviews.
   Do **not** focus group moments such as chants, cheers or a tribe shouting its motto. There the room is the content, so clean them only.
4. **Per-source polish** (ffmpeg `-af` while decoding):
   - Room clips, after cleaning: `highpass=f=90,lowpass=f=11000,dynaudnorm=f=150:g=11:p=0.9:m=6`. Keep the `dynaudnorm` max gain low, or it lifts the gaps back up. Apply focus after it.
   - Voice-over: `highpass=f=80,lowpass=f=11500,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=160`, plus a faint `aecho` if it was recorded drier than the room.
   - Narrator separated by Demucs: `highpass=f=80,lowpass=f=11500,afftdn=nf=-30:nr=8`.
5. **Match the voices.** Normalise each piece on its louder 60% of 50 ms frames, so pauses don't skew the level. Then give each piece a 60 ms fade-in and a 120 ms fade-out so the joins don't click.
6. **Music bed** from the Demucs `no_vocals` stem:
   - Find steady passages: smoothed level between -42 and -31 dB, lasting at least 10 s.
   - Join them on onset peaks with 0.12 s equal-power crossfades.
   - The stem alone dips wherever the old voice was; this avoids those dips.
7. **Ducking.**
   - Build a speech mask from the placed voices, and fill gaps shorter than 1.4 s so the music doesn't pump between close lines.
   - Music gain is 0.30 under speech, 1.0 in the open, smoothed with a 0.7 s Hann window. Fade the music in over the first seconds and out over the last 2.5 s.
8. **Sound effects** (whoosh, hit, thud, riser) can be synthesised in numpy. Keep them low under the voice.
9. **Master:** `loudnorm=I=-16:TP=-1.5:LRA=11` for a landscape film (around -14 for social).

## Checks before sending

- **Every clip ends after its last word.** Compare each clip's end with the last word's `end` time in the transcript, and leave 0.2 s or more of air. A clip that stops at a word's *start* cuts the word: version 20 lost "trainings" this way.
- **Re-transcribe the cleaned mix of a noisy section.** If faster-whisper now catches more of the speaker's words, clarity went up.
- Measure noise in a pause before and after (RMS in dB). Expect 7 to 10 dB from DeepFilterNet alone and much more with focus.
- Run `ebur128` on the final file. Then say plainly that you measured the audio and could not listen to it, and ask the person to confirm by ear.

## Limits

- DeepFilterNet cannot separate two people talking at once. Focus helps only between the main speaker's words.
- Focus needs accurate word times. If someone else's words are transcribed as the speaker's, the room comes up there too.
- Over-cleaned voices sound thin. If a voice sounds watery, mix 10 to 20% of the original back in.

## ffmpeg-only fallback (no Python models)

When the models can't be installed, decode each live clip through
`highpass=f=90,lowpass=f=11000,afftdn=nf=-28:nr=14:tn=1,agate=threshold=0.02:ratio=3:attack=10:release=250,dynaudnorm=f=150:g=11:p=0.9:m=6`.
Adjust the `agate` threshold per clip, and tell the person that this is the reduced method. Speaker focus still works if you have any word timings, because it only needs numpy.
