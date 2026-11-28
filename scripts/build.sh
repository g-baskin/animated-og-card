#!/usr/bin/env bash
# Builds "$DIST"/card.png (poster), card.webp + card.gif (animated), card.mp4 (video).
# Usage: ./scripts/build.sh "Title" "subtitle"   (DIST=dir to write elsewhere)
set -euo pipefail
cd "$(dirname "$0")/.."
DIST="${DIST:-dist}"
# Homebrew's plain ffmpeg lacks libwebp; fall back to ffmpeg-full if it is installed.
if ! ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libwebp; then
  for d in /opt/homebrew/opt/ffmpeg-full/bin /usr/local/opt/ffmpeg-full/bin; do
    if [ -x "$d/ffmpeg" ]; then PATH="$d:$PATH"; break; fi
  done
  ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libwebp ||
    { echo "error: ffmpeg needs libwebp (try: brew install ffmpeg-full)" >&2; exit 1; }
fi
rm -rf build && mkdir -p build "$DIST"
python3 scripts/make_frames.py "${1:-My Project}" "${2:-github.com/you/my-project}"
F=build/frames/f%04d.png
cp build/frames/f0000.png "$DIST"/card.png
ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libx264 -preset veryfast \
  -pix_fmt yuv420p -movflags +faststart -crf 23 "$DIST"/card.mp4
ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libwebp -loop 0 -quality 75 "$DIST"/card.webp
ffmpeg -y -loglevel error -framerate 12 -i "$F" \
  -vf "fps=12,scale=600:-1:flags=neighbor,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  -loop 0 "$DIST"/card.gif
ls -lh "$DIST"
python3 scripts/check.py "$DIST"
