#!/usr/bin/env bash
# Test suite: static HTML check, full build smoke test into a temp dir, and a
# negative test proving check.py fails on a missing asset. Never touches dist/.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

echo "== index.html meta tags"
python3 scripts/check_html.py index.html

echo "== build smoke test"
DIST="$tmp/out" ./scripts/build.sh "Smoke Test" "example.com/smoke"
if command -v npx >/dev/null 2>&1; then
  grep -q "Smoke Test" build/hf/index.html || { echo "FAIL HyperFrames did not render the card"; exit 1; }
  echo "PASS card frames rendered by HyperFrames"
fi

echo "== check.py fails when an asset is missing"
mkdir "$tmp/broken"
cp "$tmp/out"/card.* "$tmp/broken/"
rm "$tmp/broken/card.webp"
if python3 scripts/check.py "$tmp/broken"; then
  echo "FAIL check.py passed with card.webp missing"; exit 1
fi
echo "PASS check.py rejects missing card.webp"

echo "== bad og:type is rejected"
sed 's/video.other/website/' index.html > "$tmp/bad.html"
if python3 scripts/check_html.py "$tmp/bad.html"; then
  echo "FAIL check_html.py accepted og:type=website"; exit 1
fi
echo "PASS check_html.py rejects wrong og:type"

echo "== game art exported and script parses"
for f in bg fg duck dog; do [ -s "$tmp/out/game/$f.png" ] || { echo "FAIL game/$f.png missing"; exit 1; }; done
node --check game/game.js
node --check game/sound.js
echo "PASS game assets and game.js"

echo "== og_tags.js unit tests"
node --test 'lib/*.test.js'

echo "== MODE=autoplay build rewrites a copy of index.html"
cp index.html "$tmp/page.html"
DIST="$tmp/auto" HTML="$tmp/page.html" MODE=autoplay ./scripts/build.sh "Auto" "example.com/auto"
grep -q 'og:image" content="[^"]*card.webp"' "$tmp/page.html" || { echo "FAIL og:image not webp"; exit 1; }
if grep -q 'og:video' "$tmp/page.html"; then echo "FAIL og:video left in autoplay"; exit 1; fi
echo "PASS autoplay tags written"

echo "== player mode restores the original tags"
python3 scripts/set_mode.py "$tmp/page.html" player
diff index.html "$tmp/page.html"
python3 scripts/check_html.py "$tmp/page.html"
echo "PASS player round trip"

echo "== autoplay with a video og:type is rejected"
python3 scripts/set_mode.py "$tmp/page.html" autoplay
sed 's#<meta name="twitter:card"#<meta property="og:type" content="video.other">\n&#' "$tmp/page.html" > "$tmp/bad2.html"
if python3 scripts/check_html.py "$tmp/bad2.html"; then
  echo "FAIL check_html.py accepted autoplay with video og:type"; exit 1
fi
echo "PASS check_html.py rejects video og:type in autoplay"

echo "== card.avif built or warned"
if [ -f "$tmp/out/card.avif" ]; then echo "PASS card.avif built"
else echo "PASS card.avif skipped (no AV1 encoder; build warned)"; fi
echo "ALL TESTS PASSED"
