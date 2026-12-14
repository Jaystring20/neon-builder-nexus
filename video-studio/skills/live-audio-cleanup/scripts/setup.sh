#!/usr/bin/env bash
# One-time setup for live-audio-cleanup. Safe to re-run.
# Creates ~/.audio-clean (Python venv + DeepFilterNet3 weights). Needs python3, ffmpeg, curl.
set -euo pipefail
ENV="${AUDIO_CLEAN_HOME:-$HOME/.audio-clean}"
python3 -m venv "$ENV"
"$ENV/bin/pip" install -q --upgrade pip
"$ENV/bin/pip" install -q torch deepfilternet safetensors demucs faster-whisper numpy
mkdir -p "$ENV/DeepFilterNet3"
for f in config.ini model.safetensors; do
  [ -s "$ENV/DeepFilterNet3/$f" ] || curl -sfL -o "$ENV/DeepFilterNet3/$f" "https://huggingface.co/fal/DeepFilterNet3/resolve/main/$f"
done
"$ENV/bin/python" -c "import df, safetensors, demucs, faster_whisper; print('live-audio-cleanup ready in $ENV')"
