#!/usr/bin/env bash
# Checks a DEPLOYED card page the way link-preview bots see it.
# Usage: ./scripts/check_live.sh https://your-site.example/
set -uo pipefail
URL="${1:?usage: check_live.sh PAGE_URL}"
fail=0; pass(){ echo "PASS $*"; }; bad(){ echo "FAIL $*"; fail=1; }

HTML=$(curl -sL -A "facebookexternalhit/1.1" "$URL") || { bad "page fetch"; exit 1; }
tag(){ printf '%s' "$HTML" | grep -oiE "<meta[^>]+property=\"$1\"[^>]*>" | head -1 \
       | sed -E 's/.*content="([^"]*)".*/\1/'; }

TYPE=$(tag "og:type"); IMG=$(tag "og:image"); VID=$(tag "og:video")
if [[ "$TYPE" == video* ]]; then pass "og:type=$TYPE (Discord needs video.*)"; else bad "og:type='$TYPE' must be video.other for Discord"; fi
if [[ "$IMG" == https://* ]]; then pass "og:image absolute https"; else bad "og:image missing or not absolute https: '$IMG'"; fi
if [[ "$VID" == https://* ]]; then pass "og:video absolute https"; else bad "og:video missing or not absolute https: '$VID'"; fi
[[ "$HTML" == *BASE_URL* ]] && bad "BASE_URL placeholder still in page"

if [[ -n "$IMG" ]]; then
  CT=$(curl -sI "$IMG" | grep -i '^content-type' | tr -d '\r')
  if [[ "$CT" =~ image/ ]]; then pass "image $CT"; else bad "image content-type: '$CT'"; fi
fi
if [[ -n "$VID" ]]; then
  CT=$(curl -sI "$VID" | grep -i '^content-type' | tr -d '\r')
  if [[ "$CT" =~ video/mp4 ]]; then pass "video $CT"; else bad "video content-type: '$CT'"; fi
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-1' "$VID")
  if [[ "$CODE" == 206 ]]; then pass "byte-range returns 206 (iMessage will play)"
  else bad "byte-range returned $CODE, iMessage will fall back to the poster"; fi
fi
exit $fail
