#!/usr/bin/env bash
# Turns ANY clip (recorded, AI-generated, screen capture) into a seamless loop
# by crossfading its ending into its beginning, then makes the matching poster.
# Usage: ./scripts/loop_clip.sh input.mp4 [fade_seconds=1] [out_dir=dist]
set -euo pipefail
IN="${1:?usage: loop_clip.sh input.mp4 [fade_seconds] [out_dir]}"
FADE="${2:-1}"; OUT="${3:-dist}"; mkdir -p "$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
OFFSET=$(python3 -c "print(max(0.1, $DUR - 2*$FADE))")
ffmpeg -y -loglevel error -i "$IN" -filter_complex \
 "[0:v]scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630,fps=30,split[a][b];\
  [a]trim=start=$FADE,setpts=PTS-STARTPTS[body];\
  [b]trim=0:$FADE,setpts=PTS-STARTPTS[head];\
  [body][head]xfade=transition=fade:duration=$FADE:offset=$OFFSET,format=yuv420p[v]" \
 -map "[v]" -an -c:v libx264 -preset veryfast -crf 23 -movflags +faststart "$OUT/card.mp4"
ffmpeg -y -loglevel error -i "$OUT/card.mp4" -frames:v 1 "$OUT/card.png"
echo "wrote $OUT/card.mp4 (seamless loop) and $OUT/card.png (poster = frame 0)"
