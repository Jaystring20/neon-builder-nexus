#!/bin/sh
# usage: mixmusic.sh vo.wav music.mp3 out.mp3 total_seconds vo_end_seconds
# A track within 5% of the film length is time-stretched (pitch kept) so its own ending lands on the end card;
# a longer track is cut and faded out.
VO="$1"; MU="$2"; OUT="$3"; T="$4"; VE="$5"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MU")
FIT=$(python3 -c "d=$DUR;t=$T;r=d/t;print(('atempo=%.5f,'%r) if 0.95<=r<=1.05 else '')")
ffmpeg -v error -y -i "$VO" -i "$MU" -filter_complex "
[1:a]${FIT}atrim=0:$T,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=-9dB,afade=t=in:st=0:d=1.2,afade=t=out:st=$(python3 -c "print($T-2.8)"):d=2.8[mu];
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][key];
[mu][key]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=450:makeup=1[duck];
[duck]volume='if(gt(t,$VE),min(1+0.45*(t-$VE),1.9),1)':eval=frame[swell];
[vo][swell]amix=inputs=2:duration=first:normalize=0[out]" -map "[out]" -ar 48000 "$OUT.tmp.wav"
# fixed-gain two-pass loudness: a one-pass loudnorm pumps at the start of a file
python3 "$(dirname "$0")/norm2pass.py" "$OUT.tmp.wav" "$OUT" -16 -1.5 >/dev/null && rm -f "$OUT.tmp.wav"
echo "$(basename $OUT): track ${DUR}s -> ${FIT:-cut and fade}"
