#!/usr/bin/env bash
# Contact sheet of a video: one frame every N seconds, tiled. Usage: contact_sheet.sh video.mp4 out.jpg [every_s=1] [cols=8]
set -euo pipefail
v="$1"; o="$2"; e="${3:-1}"; c="${4:-8}"
ffmpeg -hide_banner -loglevel error -y -i "$v" -vf "fps=1/$e,scale=320:-1,tile=${c}x6" -frames:v 1 "$o"
echo "$o"
