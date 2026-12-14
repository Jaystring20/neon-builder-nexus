# DCH video studio

Skills and agents for making and editing DCH and BuildWithJA video, then handing it to the DCH Social Studio (Postiz) as drafts.

Run `video-studio/install.sh`, then restart Claude Code.

## Agents (run in this order)

1. `dch-video-director`: story, hook, storyboard, captions
2. `dch-motion-builder`: HyperFrames builds (motion graphics)
3. `dch-video-editor`: real footage (ffmpeg, captions, Shorts)
4. `dch-video-qa`: read-only check before publishing
5. `dch-studio-publisher`: Postiz drafts only, after approval

## Our own skills

- `dch-social-video`, `hook-story-post`: DCH and BuildWithJA social video.
- `talking-head-effects`, `speaker-reframe`: talking-head effects and 9:16 reframing.
- `live-audio-cleanup`: models for room audio (DeepFilterNet3 speech enhancement, speaker focus, Demucs htdemucs, faster-whisper word timings) and the blend recipe.
- `experiential-event-film`: event and training films (intro in the claim-card style, story-to-real match cuts, lessons montage, testimonials, fact rules).

## Not installed (and why)

- Ghost Editor: Apple-silicon Mac only.
- MotionClone: Windows only, needs a Codex CLI and ChatGPT account.
- openai-whisper: heavy PyTorch install; faster-whisper and HyperFrames transcribe cover it.
