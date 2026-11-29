#!/usr/bin/env bash
# Builds "$DIST"/card.png (poster), card.webp + card.gif (+ card.avif) (animated), card.mp4 (video).
# Usage: ./scripts/build.sh "Title" "subtitle"   (DIST=dir to write elsewhere)
#   FRAMES=python skips HyperFrames and draws the card frames with Pillow
#   MODE=autoplay|player rewrites $HTML (default index.html) to that tag set; IMAGE=webp|avif|gif
set -euo pipefail
cd "$(dirname "$0")/.."
DIST="${DIST:-dist}"
HTML="${HTML:-index.html}"
case "${MODE:-}" in ""|autoplay|player) ;; *) echo "error: MODE must be autoplay or player" >&2; exit 1 ;; esac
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
# Card frames come from HyperFrames (hyperframes/index.html rendered in headless Chrome).
# FRAMES=python, a custom sprite in assets/sprite/, or no npx keeps the Pillow frames instead.
if [ "${FRAMES:-hyperframes}" = hyperframes ] && ! ls assets/sprite/*.png >/dev/null 2>&1; then
  if command -v npx >/dev/null 2>&1; then
    python3 scripts/hf_frames.py "${1:-My Project}" "${2:-github.com/you/my-project}"
  else
    echo "warning: npx not found (Node 22+ needed for HyperFrames); using Pillow frames" >&2
  fi
fi
# Game art for index.html (same sprites as the card).
rm -rf "$DIST"/game && cp -r build/game "$DIST"/game
F=build/frames/f%04d.png
cp build/frames/f0000.png "$DIST"/card.png
ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libx264 -preset veryfast \
  -pix_fmt yuv420p -movflags +faststart -crf 23 "$DIST"/card.mp4
# Pillow's animated WebP stores only changed pixels per frame: pixel art stays lossless and small.
python3 - "$DIST"/card.webp <<'PY'
import glob, sys
from PIL import Image
fs = [Image.open(p).convert("RGB") for p in sorted(glob.glob("build/frames/*.png"))]
fs[0].save(sys.argv[1], save_all=True, append_images=fs[1:], duration=42, loop=0, lossless=True, method=4)
PY
ffmpeg -y -loglevel error -framerate 12 -i "$F" \
  -vf "fps=12,scale=600:-1:flags=neighbor,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  -loop 0 "$DIST"/card.gif
encoders=$(ffmpeg -hide_banner -encoders 2>/dev/null)
rm -f "$DIST"/card.avif
if grep -q libsvtav1 <<<"$encoders"; then
  SVT_LOG=1 ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libsvtav1 -crf 40 -pix_fmt yuv420p \
    -loop 0 "$DIST"/card.avif
elif grep -q libaom-av1 <<<"$encoders"; then
  ffmpeg -y -loglevel error -framerate 24 -i "$F" -c:v libaom-av1 -cpu-used 8 -crf 40 \
    -pix_fmt yuv420p -loop 0 "$DIST"/card.avif
else
  echo "warning: ffmpeg has no AV1 encoder (libsvtav1/libaom-av1); skipping card.avif" >&2
fi
ls -lh "$DIST"
python3 scripts/check.py "$DIST"
if [ -n "${MODE:-}" ]; then
  python3 scripts/set_mode.py "$HTML" "$MODE" "${IMAGE:-webp}"
  python3 scripts/check_html.py "$HTML"
fi
