---
name: experiential-event-film
description: Build a short cinematic film of a training, workshop or experiential learning event from live footage, a narrated story, voice-overs and testimonials. Covers a corporate intro in the "black card, claim cards, kinetic words" style, match cuts between illustrated story characters and the real participants, a lessons montage synced to the narrator, testimonials, and an end card. Use for event recaps, facilitator showreels and client case films that must stay under a set length.
---

# Experiential event film

Learned on a client film of a leadership training simulation. The film is an allegory: illustrated story characters stand for the real groups in the room, and the facilitator plays the prince. It went through more than 20 versions. The rules below come from the client's corrections.

This skill stands alone; it needs only ffmpeg, Python with numpy, faster-whisper for word timings, and Playwright for overlays. If the `live-audio-cleanup` skill is installed, use it for the sound; otherwise follow the short audio section below. Helper scripts are in this skill's `scripts/` folder (`$SKILL` below).

## Structure that worked (16:9, 1080p, hard cap 3:30)

| Beat | What it does |
|---|---|
| Intro (about 36 s) | Company intro in the reference style, below. Ends on the film title. |
| Story chapters | Narration over the illustrated deck art (Ken Burns push), interleaved with the live beats below. |
| Bridge, prince | The facilitator in a split screen with the story's prince. |
| Tribes | Each group: art push, zoom-through into the real group, freeze frame, name card with a thud. |
| Story in the room | The facilitator telling the story live, with captions. |
| Lessons montage | The narrator's lesson line; each lesson word lands on a matching live shot. |
| Voices from the room | Two or three testimonials, trimmed to the praise and the learning. |
| Close | A question card, then an end card with the title, client, facilitator, the lessons and the logo. |

Write a `plan.py` that holds the order and lengths, and emits `timeline.json`. Have the audio and assembly scripts read that file, so a change of order or length flows everywhere.

## Corporate intro (the claim-card reference pattern)

The client's reference was an experiential-events company's promo video. Study a reference by frames and transcript before building: make 1 fps contact sheets (`bash $SKILL/scripts/contact_sheet.sh ref.mp4 sheet.jpg`) and run faster-whisper. Never claim to have reviewed a video you could not open. Ask for an upload instead.

1. **Black card, about 3 s.** One small, plain line of company positioning, with the music alone.
2. **A participant's honest framing** of the problem ("the training we are used to… review all the slides… this is something different"). Start from their first word, and cover long pauses and soft-focus starts with b-roll.
3. **A slow dissolve (0.9 s) into the facilitator's answer** ("But we beg to differ"). It must be smooth: an L-cut with the music rising under it, no hit.
4. **Claim cards.** Full-frame deep panels at about 75 to 88% opacity over moving footage, with heavy sans type and a gold script accent. Cut each one in on the voice-over line it supports.
5. **Kinetic words** on the voice-over's verbs (LEARN, GROW, HAVE FUN, BREAK DOWN THE WALLS), cut on the word with a soft hit.
6. **Past-programme cards**, then the title. Tie the past work to *this* film. A card without that link reads as a random list, and the client rejected it.

## Facts and claims (the client cares most about this)

- Use only facts the client gave or that are on their website. Prefer the site's own wording for years and reach.
- Separate **company** claims from the **founder's personal** record. Leave personal roles, jobs, academic posts and personal metrics out of a company film. Personal client lists and scores ("his clients", "his NPS") stay out until the client confirms they belong to the company.
- Describe a client engagement by its programme and audience, not by nationality ("a six-week inclusive culture programme for the board and senior leaders").
- Use only the outcome the activity was meant to teach. Drop a scoreboard or scores if the client wants the lesson instead.
- Never use footage of sensitive internal discussions such as team finances. Cut complaints out of testimonials, for example about the training's timing.
- No em-dashes in on-screen copy.

## Match cuts between story art and real people

- Tribe: `push` (zoompan 1.00 to 1.16 over 1 s on the deck art), then `xfade=transition=zoomin:duration=0.3` into the live clip, then a freeze (`trim` 0.45 s + `tpad=stop_mode=clone:stop_duration=0.5`, with saturation and contrast slightly up), then the name-card overlay. Add a whoosh, hit and thud.
- Prince: an `hstack` split screen of the art and the facilitator, with the line about the prince.
- Check that each card names the right group. Confirm group names with the client, because transcripts mishear made-up names.

## Lessons montage

Take the narrator's exact word times for each lesson word. Cut to a matching shot (trading cards for Trade, a table deal for Negotiation, people celebrating together for Partnership, and so on). Bring the word in 0.15 to 0.2 s before it is spoken, and finish with all the words together on one line. Use the same line on the end card.

## Rendering rules that prevent bugs

- Every `xfade` input needs the same timebase. Use `fps=25,settb=AVTB` in that order (`fps` resets the timebase).
- Make each segment exactly its planned length: `tpad=stop_mode=clone` then `trim=0:<dur>`. Probe every segment.
- Render overlays (lower thirds, cards, kinetic words, end card) as HTML through Playwright: put each card in a 1920x1080 element with an id and run `node $SKILL/scripts/render_overlays.js cards.html outdir id1 id2 ...` to get transparent PNGs. Fade them in with `format=rgba,fade=...:alpha=1` and `overlay=enable='between(t,a,b)'`.
- Captions: write an ASS file per segment with `\fad(150,150)`. Keep them clear of the cards, which sit bottom-left at about 160 px.
- Keep the master (CRF 18) and send a review copy (CRF 24). Check the length against the cap and the loudness on every version.

## Audio in brief (when live-audio-cleanup is not installed)

- Clean each live clip (at least `afftdn` and `highpass`). Between the main speaker's words, pull the room down about 18 dB using the word timings, but never on group chants.
- Separate a narration with baked-in music (Demucs `--two-stems vocals`) and build the music bed from the steady passages of the music stem.
- Match each voice's level, fade every join, and duck the music to about 0.3 under speech, filling gaps shorter than 1.4 s.
- Master with `loudnorm=I=-16:TP=-1.5:LRA=11`.
- Check that every clip ends after its last spoken word.

## Review loop

After each version, make a contact sheet of key moments and look at it before sending. Give a short "what changed and where" with timecodes. Ask for reference material as soon as you can't access it, and keep a running list of the client's corrections so they are not repeated.

## Music bed (find it, fit it, mix it)

1. **Measure the reference.** Separate the reference film's music (Demucs) and measure tempo, key, energy by 5 seconds and how far it sits under the voice. Example (Eagle's Flight): about 144 BPM, major, quiet for 10 s, full energy from 25 s, 8 to 10 dB under the voice.
2. **Find licensed tracks.** Read the licence page itself, not a blog about it. Mixkit's Stock Music Free licence allows commercial use online with no credit, and excludes TV and radio broadcast, CD and DVD. Pixabay is similar but some tracks are registered with YouTube Content ID. If the film must go to broadcast or disc, buy a track that says so.
3. **Rank by measurement, not by title.** Download candidates and measure tempo, key, brightness, percussion and length with librosa. Prefer major key, 118 to 144 BPM, driving, at least 100 s.
4. **Fit to the film.** `scripts/fit_music.py track.mp3 out.wav END_TARGET TOTAL` removes whole bars from the middle (keeping intro and ending), joins on the beat and nudges tempo under 6% so the track's own final chord lands on the end card. Many tracks carry silence after their last note: measure where the sound really ends before stretching.
5. **Mix.** `scripts/mixmusic.sh vo.wav music.wav out.mp3 TOTAL VO_END` ducks the music under the voice, swells it after the last word, fades out and normalises to -16 LUFS with a fixed-gain two-pass (`scripts/norm2pass.py`; a one-pass loudnorm pumps at the start of a file). Refit the music whenever the voice-over length changes.
6. **Keep a licence record**: track, artist, page URL, licence terms and the date you read them.
