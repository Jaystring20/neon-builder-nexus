# Post-production scripts (worked example: the PTC film)

These are the scripts from the PTC Eagle's Flight-style film, kept as a working example. They carry that
film's paths, card list and timings at the top of each file. Copy them into the new project's `film/`
folder and edit those constants; the logic is general.

Run order (each step reads the previous output):

1. `build2.py`-style shot builder (in the project) cuts the base film on the voice-over and track beats;
   `pacing.py` gives the target shot length per mood and preset. Save the plan (`PLAN_ONLY=1`).
2. `captions.py` -> `captions.ass` and `.srt` from the voice-over word times; hidden while a card is up.
3. `motion_cards.py` -> animated card page; `render_motion.js` (uses `motion_engine.js`) renders each
   card frame by frame with Playwright; encode each to `qtrle` `.mov` (keeps alpha).
4. `ramp_cut.py` -> speed ramps inside energetic shots, cut times unchanged -> `base_ramp.mp4`.
5. `finish.py` -> colour grade (`grade.txt`), whips and light leaks on measured cuts, vignette, grain.
   Needs `fx/leak.mov` (see SKILL.md) and the cut list from `sfx_layer.py` (scene detection).
6. `comp_motion.py` -> lays the animated cards and captions over the finished footage.
7. `sfx_layer.py` -> sound cues placed on card entries, kinetic words, the logo and cuts; mix with the
   music mix and remux. Re-encode the final with `-tune grain -b:v 10M` (grain makes CRF files huge).

`emblem.py` rebuilds a crisp icon from a small raster logo when no vector logo exists.
