---
name: voice-clone-narration
description: "Clone a consenting person's voice for short narration lines and build a finished voice-over from their real recording plus the cloned lines. Use when a film, reel or training video needs new lines in someone's own voice, when a voice-over must be adapted to a new script, or when real and cloned lines must be mixed on one timeline. Open-source Chatterbox model with a built-in watermark, every line checked for correct words, a cue sheet showing which lines are real and which are cloned."
---

# Voice-clone narration

Turns a few seconds of a person's real voice into new lines, checks each one, and lays real and cloned lines on one timeline. Built and tested on a real client film; the workflow below is what worked.

## Rules before anything else (not optional)

1. **Consent first.** Clone only a person who has agreed, and get that in writing (a message is enough). Ask what they agree to: which films, which kinds of lines.
2. **They approve every new line before release.** The words are theirs. Show the script, get a tick per line.
3. **Never use a clone to put words in someone's mouth they would not say** (claims, endorsements, results, anything they have not confirmed).
4. **Keep the watermark.** Chatterbox marks every line with an inaudible Perth watermark. Do not strip it. Check it with `scripts/check_watermark.py` · `scripts/check_vowel.py` · `scripts/norm2pass.py` (1.0 = marked).
5. **Say which lines are cloned.** Keep a separate unmixed copy of every cloned line and the cue sheet. Music in the final mix can weaken the mark, so the unmixed copy is the record.
6. **Prefer the real voice.** Use their own recording wherever they said it. Treat clones as a scratch track until the person can record the final lines themselves, and offer that.

## Setup (once per machine)

`sh scripts/setup.sh` makes `~/.voice-clone` with Chatterbox, faster-whisper and the watermark detector. It needs ffmpeg and Python 3. Weights (about 3 GB) download from huggingface.co on first use. It runs on CPU: expect roughly 1.5 minutes of compute per 14 seconds of speech, so batch lines and run in the background.
Known trap: Chatterbox needs `setuptools<81` (for `pkg_resources`), or generation fails with `'NoneType' object is not callable`. The setup script pins it.

## Workflow

1. **Voice sample.** Find 10 to 20 seconds where the person speaks naturally with energy, one speaker, no music. A bold, lively passage gives a lively clone; a slow, careful one gives a slow clone. Cut it with `sh scripts/make_reference.sh in.wav START END ref.wav`. Clean noisy audio first (live-audio-cleanup skill). Try two samples and compare.
2. **Measure their pace.** Transcribe their real recording with word times and compute words per second (for example 2.4). Choose `speed` so a cloned line lands at that pace: the clone usually comes out about 6 percent slow, so `1.06` is a good start. Never go above 1.1; the voice starts to sound squeaky.
3. **Write the lines for the ear.** Short sentences. Numbers as words ("ten"). Spell a made-up word the way it is said ("Fusion", not "FUSION"). Put a full stop where a breath belongs. Long lists drag: split them into `parts` with a `gap`.
4. **Set the mood per line.** `ex` (exaggeration) and `cfg` (guidance):

| Moment | ex | cfg |
| --- | --- | --- |
| Confident, quick (opening claims) | 0.7 | 0.3 |
| Warm, proud (who it is for) | 0.6 | 0.35 |
| Energetic, storytelling | 0.85 | 0.3 |
| Punchy (a promise, one word at a time) | 0.8 | 0.3 |
| Steady, closing | 0.6 | 0.35 |

5. **Generate and check.** Write `spec.json` (format at the top of `scripts/clone_lines.py`) and run `~/.voice-clone/bin/python scripts/clone_lines.py spec.json`. For each line it tries several seeds, checks the words with a speech recogniser, checks the watermark, and keeps the best. Read the warnings.
6. **Listen.** The checker catches wrong words, not wrong feeling. Play each line next to the person's real voice. Fix by rewording, a different seed, a different sample, or by asking them to record it.
7. **Assemble.** Write `plan.json` (format at the top of `scripts/assemble.py`) with `real`, `clone` and `room` segments and the gap before each. Run `python scripts/assemble.py plan.json`. It normalises loudness (about -16 LUFS), fades every join, writes the voice-over and a cue sheet, and warns if it is over your time limit. Turn on the smoothing options (`room`, `room_tone`, `tail_real`, `bus`, all described at the top of `assemble.py`): without them every pause is digital silence and each line pops in and out of nothing, which is what makes real and cloned lines sound stitched. Use even gaps (about 0.8 s between beats, 0.4 s inside one). When you re-transcribe the finished file to check the words, stop right after the last word: the room-sound tail after it can make the recogniser garble the final words, even when the audio is fine.
8. **Send** the full voice-over, not just the clones, together with a readable script that marks each line real or cloned.

## Problems met, and the fix

- A word dropped at the start of a line: the silence trim was too hard. The script keeps a short lead-in so the soft first consonant survives; if a first word still goes, retake with another seed or lengthen `start_silence` in `trim()`.
- A word said twice or garbled ("Fushion", "nurtured, nurtured"): retake with other seeds, or respell the word.
- A first word that the checker reports missing but you can hear: the checker needs a short lead-in; `clone_lines.py` adds one.
- Real clips that start with "And that's why" or "So": they point at an argument the film no longer makes. Start on the first real word.
- A clone that reads lists slowly: split the list, or raise `ex` a little.
- A real clip ends with a stray syllable: a tail that runs into the next word of the source. Give that clip its own shorter `tail`.
- A 2:1 compressor on the voice-over made a soft last word unrecognisable; keep the chain to EQ and a limiter and compress on the final mix.
- Do not use a clone for anything the person has not said or approved (results, numbers, client names).

## Fitting a length limit

Cut time in this order, and listen after each step: (1) shorten the lead-in and end card (about 2 s and 3 s), (2) even gaps (0.45 s between beats, 0.2 s inside one), (3) speed up only the slow lines (measure words per second; the target here was 2.5 to 2.7; clones up to about 1.18x on top of the base 1.06x, real voices up to about 1.08x; pitch is kept), (4) shorten long pauses inside a real clip by cutting on the person's word times (`pieces` and `piece_gap` in the plan; level-based pause removal fails because breaths and room noise sit in the gaps), (5) only then cut content. Re-fit the music after every length change. Re-check every word after speeding up.

## Pronouncing a name the person says differently

The model reads spelling, not accents. If a name comes out wrong, respell it and say what the checker should still hear: use `"text": "From Kitchener to Laygus."` with `"expect": "From Kitchener to Lagos."`. Try two or three respellings with the same seed and compare. A speech recogniser cannot tell you how a word was said (it hears "Lagos" for every version), so measure the vowel: `scripts/check_vowel.py file.wav` prints the first two formants of the word after "to". An "ay" vowel (as in LAY-gus) has F1 near 450 Hz and F2 rising to about 2,000 Hz; an "ah" vowel (LAH-gos) has F1 near 720 Hz and F2 near 1,350 Hz. Then let the person pick by ear. Respellings that look right can read wrong: "Leigus" came out as "Ligas".

## Loudness: never use one-pass loudnorm on a voice-over with a quiet opening

A one-pass `loudnorm` sees a near-silent opening, boosts the gain hugely, then pulls it down when speech starts: an audible whoosh of noise at the start (35 dB louder than the pauses). `assemble.py` now uses a fixed-gain two-pass; use `scripts/norm2pass.py` for any finished mix.

## Files

`scripts/setup.sh` · `scripts/make_reference.sh` · `scripts/clone_lines.py` · `scripts/assemble.py` · `scripts/check_watermark.py` · `scripts/check_vowel.py` · `scripts/norm2pass.py`
