#!/usr/bin/env bash
# Builds dist/card.png (poster), card.webp + card.gif (animated), card.mp4 (video).
# Usage: ./scripts/build.sh "Title" "subtitle"
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf build && mkdir -p build dist
python3 scripts/make_frames.py "${1:-My Project}" "${2:-github.com/you/my-project}"
F=build/frames/f%04d.png
cp build/frames/f0000.png dist/card.png
ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libx264 -preset veryfast \
  -pix_fmt yuv420p -movflags +faststart -crf 23 dist/card.mp4
ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libwebp -loop 0 -quality 75 dist/card.webp
ffmpeg -y -loglevel error -framerate 12 -i "$F" \
  -vf "fps=12,scale=600:-1:flags=neighbor,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  -loop 0 dist/card.gif
ls -lh dist
python3 scripts/check.py dist
