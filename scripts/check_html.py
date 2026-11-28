"""Static checks for index.html meta tags (no network).
  1. og:type is video.other (Discord only plays og:video with this type)
  2. Every og:/twitter: URL is absolute https or still the BASE_URL placeholder
Usage: python3 scripts/check_html.py [index.html]"""

import re
import sys

path = sys.argv[1] if len(sys.argv) > 1 else "index.html"
html = open(path, encoding="utf-8").read()
meta = dict(re.findall(r'<meta\s+(?:property|name)="([^"]+)"\s+content="([^"]*)"', html))
failed = False


def report(ok, msg):
    global failed
    failed |= not ok
    print(("PASS " if ok else "FAIL ") + msg)


og_type = meta.get("og:type")
report(og_type == "video.other", f"og:type is video.other (got {og_type!r})")
url_keys = [
    k for k in meta if k.startswith(("og:", "twitter:")) and k.endswith(("url", "image", "video"))
]
report(bool(url_keys), "og/twitter URL tags present")
for k in url_keys:
    v = meta[k]
    report(v.startswith(("https://", "BASE_URL/")), f"{k} is absolute https or BASE_URL ({v})")
sys.exit(1 if failed else 0)
