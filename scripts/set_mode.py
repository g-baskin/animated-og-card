"""Switch index.html between the player tag set (og:video) and the autoplay set (animated og:image).
Idempotent. Mirrors lib/og_tags.js, for static hosts without Cloudflare Functions.
Usage: python3 scripts/set_mode.py index.html autoplay|player [webp|avif|gif]"""

import re
import sys

VIDEO_BLOCK = """  <!-- Video: played by Discord and (often) iMessage -->
  <meta property="og:video" content="{base}/dist/card.mp4">
  <meta property="og:video:secure_url" content="{base}/dist/card.mp4">
  <meta property="og:video:type" content="video/mp4">
  <meta property="og:video:width" content="1200">
  <meta property="og:video:height" content="630">
"""
VIDEO_RE = re.compile(
    r'^[ \t]*<meta\s+property="og:video[^"]*"\s+content="[^"]*"\s*/?>[ \t]*\n', re.M
)
COMMENT_RE = re.compile(r"^[ \t]*<!--\s*Video:[^>]*-->[ \t]*\n", re.M)
IMAGE_RE = r'(<meta\s+{attr}="{key}"\s+content="([^"]*?)/dist/)card\.(?:png|webp|gif|avif)(")'


def set_mode(html, mode, image="webp"):
    if mode not in ("autoplay", "player") or image not in ("webp", "avif", "gif"):
        raise ValueError(f"bad mode/image: {mode} {image}")
    m = re.search(IMAGE_RE.format(attr="property", key="og:image"), html)
    if not m:
        raise ValueError("og:image tag with /dist/card.* not found")
    base = m.group(2)
    html = COMMENT_RE.sub("", VIDEO_RE.sub("", html))
    html = re.sub(r"\n[ \t]*\n(?:[ \t]*\n)+", "\n\n", html)
    file = f"card.{image}" if mode == "autoplay" else "card.png"
    og_type = "website" if mode == "autoplay" else "video.other"
    html = re.sub(r'(<meta\s+property="og:type"\s+content=")[^"]*(")', rf"\g<1>{og_type}\2", html)
    for attr, key in (("property", "og:image"), ("name", "twitter:image")):
        html = re.sub(IMAGE_RE.format(attr=attr, key=key), rf"\g<1>{file}\3", html)
    if mode == "player":
        anchor = re.search(r'^[ \t]*<meta\s+name="twitter:card"', html, re.M)
        if not anchor:
            raise ValueError("twitter:card tag not found")
        block = VIDEO_BLOCK.format(base=base) + "\n"
        html = html[: anchor.start()] + block + html[anchor.start() :]
    return html


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    path = sys.argv[1]
    with open(path, encoding="utf-8") as f:
        src = f.read()
    out = set_mode(src, sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "webp")
    with open(path, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"{path}: {sys.argv[2]} mode")
