"""Generate placeholder animation frames: a 16-bit-style pixel bird
flapping back and forth across a 1200x630 card. Swap in your own sprite
by dropping PNG frames into assets/sprite/ (see README)."""

import glob
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
FPS, SECONDS = 24, 4
TITLE = sys.argv[1] if len(sys.argv) > 1 else "My Project"
SUBTITLE = sys.argv[2] if len(sys.argv) > 2 else "github.com/you/my-project"
OUT = "build/frames"
os.makedirs(OUT, exist_ok=True)

# 12x10 pixel bird, two wing poses. . = empty, k = outline, b = body, w = wing, y = beak, e = eye
UP = [
    "..kk........",
    ".kwwk.......",
    "kwwwwk..kkk.",
    ".kwwwkkkbbbk",
    "..kbbbbbbebk",
    ".kbbbbbbbbyy",
    ".kbbbbbbbbk.",
    "..kbbbbbbk..",
    "...kkkkkk...",
    "............",
]
DOWN = [
    "............",
    "............",
    "........kkk.",
    "..kkkkkkbbbk",
    ".kbbbbbbbebk",
    "kbbwwwbbbbyy",
    "kwwwwwkbbbk.",
    ".kwwwk.bbk..",
    "..kkk.kkkk..",
    "............",
]
PAL = {
    "k": (20, 20, 35),
    "b": (90, 170, 255),
    "w": (40, 110, 220),
    "y": (255, 200, 40),
    "e": (255, 255, 255),
}
PX = 10  # size of one "pixel"


def sprite(rows, flip):
    img = Image.new("RGBA", (len(rows[0]) * PX, len(rows) * PX), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c in PAL:
                d.rectangle([x * PX, y * PX, x * PX + PX - 1, y * PX + PX - 1], fill=PAL[c])
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img


custom = sorted(glob.glob("assets/sprite/*.png"))


def frame_sprite(i, flip):
    if custom:
        s = Image.open(custom[(i // 4) % len(custom)]).convert("RGBA")
        s = s.resize((s.width * PX // 2, s.height * PX // 2), Image.NEAREST)
        return s.transpose(Image.FLIP_LEFT_RIGHT) if flip else s
    return sprite(UP if (i // 4) % 2 == 0 else DOWN, flip)


def font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def background():
    bg = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(bg)
    for y in range(0, H, 10):  # banded sky, retro style
        t = y / H
        d.rectangle([0, y, W, y + 10], fill=(int(30 + 60 * t), int(20 + 40 * t), int(70 + 60 * t)))
    d.rectangle([0, H - 80, W, H], fill=(40, 140, 70))
    for x in range(0, W, 20):
        d.rectangle([x, H - 90, x + 9, H - 81], fill=(40, 140, 70))
    d.text((80, 90), TITLE, font=font(84), fill=(255, 255, 255))
    d.text((84, 200), SUBTITLE, font=font(34), fill=(200, 210, 255))
    return bg


BG = background()
N = FPS * SECONDS
for i in range(N):
    t = i / N
    x = (math.sin(2 * math.pi * t) + 1) / 2  # 0..1..0 back and forth
    flip = math.cos(2 * math.pi * t) < 0  # face travel direction
    s = frame_sprite(i, flip)
    px = int(80 + x * (W - 160 - s.width))
    py = int(360 + 25 * math.sin(4 * math.pi * t))  # gentle bob
    f = BG.copy()
    f.paste(s, (px, py), s)
    f.save(f"{OUT}/f{i:04d}.png")
print(f"wrote {N} frames to {OUT}")
