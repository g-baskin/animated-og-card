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
[[ "$TYPE" == video* ]] && pass "og:type=$TYPE (Discord needs video.*)" || bad "og:type='$TYPE' must be video.other for Discord"
[[ "$IMG" == https://* ]] && pass "og:image absolute https" || bad "og:image missing or not absolute https: '$IMG'"
[[ "$VID" == https://* ]] && pass "og:video absolute https" || bad "og:video missing or not absolute https: '$VID'"
[[ "$HTML" == *BASE_URL* ]] && bad "BASE_URL placeholder still in page"

if [[ -n "$IMG" ]]; then
  CT=$(curl -sI "$IMG" | grep -i '^content-type' | tr -d '\r')
  [[ "$CT" =~ image/ ]] && pass "image $CT" || bad "image content-type: '$CT'"
fi
if [[ -n "$VID" ]]; then
  CT=$(curl -sI "$VID" | grep -i '^content-type' | tr -d '\r')
  [[ "$CT" =~ video/mp4 ]] && pass "video $CT" || bad "video content-type: '$CT'"
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-1' "$VID")
  [[ "$CODE" == 206 ]] && pass "byte-range returns 206 (iMessage will play)" \
    || bad "byte-range returned $CODE, iMessage will fall back to the still"
fi
exit $fail
