#!/bin/sh
# One-time setup: a private Python environment with Chatterbox (MIT licence, open weights)
# for voice cloning, plus faster-whisper to check every generated line.
# Usage: sh setup.sh        Env goes to $VOICE_CLONE_HOME (default ~/.voice-clone)
set -e
VENV="${VOICE_CLONE_HOME:-$HOME/.voice-clone}"
command -v ffmpeg >/dev/null || { echo "ffmpeg is required"; exit 1; }
python3 -m venv "$VENV"
"$VENV/bin/pip" install --quiet --upgrade pip
# setuptools<81 keeps pkg_resources, which the Perth watermarker imports; without it
# generation fails with "'NoneType' object is not callable".
"$VENV/bin/pip" install --quiet "setuptools<81" chatterbox-tts==0.1.7 faster-whisper numpy
"$VENV/bin/python" - <<'PY'
from perth.perth_net.perth_net_implicit.perth_watermarker import PerthImplicitWatermarker
PerthImplicitWatermarker(); print("watermarker ok")
import chatterbox, faster_whisper; print("chatterbox + faster-whisper ok")
PY
echo "Ready. Run scripts with: $VENV/bin/python scripts/clone_lines.py spec.json"
echo "First generation downloads the model weights from huggingface.co (about 3 GB)."
