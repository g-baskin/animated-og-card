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
echo "ALL TESTS PASSED"
