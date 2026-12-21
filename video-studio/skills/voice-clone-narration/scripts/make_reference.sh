#!/bin/sh
# Cut a clean voice sample: make_reference.sh input.wav START END out.wav
# 10 to 20 seconds of ONE person speaking naturally with energy, no music, no other voices.
# Clean noisy recordings first (see the live-audio-cleanup skill). Output: 24 kHz mono.
[ $# -eq 4 ] || { echo "usage: $0 input START_SEC END_SEC out.wav"; exit 1; }
ffmpeg -v error -y -ss "$2" -to "$3" -i "$1" -af "highpass=f=80,loudnorm=I=-20:TP=-2" -ar 24000 -ac 1 "$4" && echo "wrote $4"
