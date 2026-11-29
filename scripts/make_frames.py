"""Generate placeholder animation frames: an NES light-gun-style scene
(sky, tree, tall grass, score bar) with a pixel mallard flying back and forth
across a 1200x630 card. Original art, not game assets. Swap in your own sprite
by dropping PNG frames into assets/sprite/ (see README)."""

import glob
import math
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

W, H = 1200, 630
FPS, SECONDS = 24, 4
TITLE = sys.argv[1] if len(sys.argv) > 1 else "My Project"
SUBTITLE = sys.argv[2] if len(sys.argv) > 2 else "github.com/you/my-project"
OUT = "build/frames"
os.makedirs(OUT, exist_ok=True)

# 16x12 pixel mallard, three wing poses.
# k = outline, g = green head, n = neck ring, c = chest, b = body, w = wing, y = bill/feet, e = eye
UP = [
    "...kk...........",
    "..kwwk..........",
    "..kwwwk....kkk..",
    "...kwwwk..kgggk.",
    "....kwwwkkggegk.",
    "..kkkbbbbbngggyy",
    ".kbbbbbbbbbccky.",
    "kbbbbbbbbbbcck..",
    ".kbbbbbbbbcck...",
    "..kkkkbbbbkk....",
    "......kykk......",
    "................",
]
MID = [
    "................",
    "................",
    "...........kkk..",
    "..........kgggk.",
    "..kkkkkkkkggegk.",
    ".kwwwwwbbbngggyy",
    "kbbwwwbbbbbccky.",
    "kbbbbbbbbbbcck..",
    ".kbbbbbbbbcck...",
    "..kkkkbbbbkk....",
    "......kykk......",
    "................",
]
DOWN = [
    "................",
    "................",
    "...........kkk..",
    "..........kgggk.",
    "...kkkkkkkggegk.",
    "..kbbbbbbbngggyy",
    ".kbbbbbbbbbccky.",
    "kbbbwwwwbbbcck..",
    ".kbwwwwwkbcck...",
    "..kwwwwk.kk.....",
    "...kwwk.kyk.....",
    "....kk..........",
]
PAL = {
    "k": (0, 0, 0),
    "g": (0, 168, 0),
    "n": (252, 252, 252),
    "c": (136, 20, 0),
    "b": (124, 124, 124),
    "w": (172, 124, 0),
    "y": (248, 184, 0),
    "e": (252, 252, 252),
}
POSES = [UP, MID, DOWN, MID]
# hit: wings flung up, startled eye; the game shows it before the duck drops
HIT = [
    "..kk......kk....",
    ".kwwk....kwwk...",
    ".kwwwk..kwwwk...",
    "..kwwwkkwwwkkk..",
    "...kwwwwwwkgggk.",
    "..kkkbbbbbkgnggk",
    ".kbbbbbbbbngggyy",
    "kbbbbbbbbbbccky.",
    ".kbbbbbbbbcck...",
    "..kkkkbbbbkk....",
    "......kykk......",
    "................",
]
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
    return sprite(POSES[(i // 3) % len(POSES)], flip)


def font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


SKY = (60, 188, 252)  # NES palette light blue
DARK, GRASS, LIGHT = (0, 88, 0), (0, 168, 0), (88, 216, 84)
DIRT, HUD_Y = (136, 112, 0), H - 70


def block(d, x, y, w, h, fill):
    if w <= 0 or h <= 0:
        return
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=fill)


def background(hud=True):
    bg = Image.new("RGB", (W, H), SKY)
    d = ImageDraw.Draw(bg)
    # tree: trunk and blocky canopy on the right
    block(d, 960, 250, 50, HUD_Y - 250, (136, 20, 0))
    for cx, cy, r in [(985, 230, 90), (930, 270, 60), (1040, 270, 60), (985, 170, 60)]:
        for y in range(cy - r, cy + r, 10):
            half = int((r * r - (y - cy) ** 2) ** 0.5) // 10 * 10
            block(d, cx - half, y, 2 * half, 10, GRASS)
    block(d, 960, 300, 20, 10, DARK)
    block(d, 1000, 200, 20, 10, DARK)
    # bushes behind the grass
    for cx in (140, 560):
        for y in range(HUD_Y - 190, HUD_Y - 110, 10):
            half = int((40**2 - (y - (HUD_Y - 150)) ** 2) ** 0.5 // 10 * 10 * 1.6)
            block(d, cx - half, y, 2 * half, 10, LIGHT)
    # tall grass with spiky blades, then a dirt strip
    top = HUD_Y - 130
    block(d, 0, top, W, HUD_Y - top, GRASS)
    for x in range(0, W, 20):
        hgt = 20 + (x * 37 % 50)
        block(d, x, top - hgt, 10, hgt, GRASS)
        block(d, x + 10, top - hgt // 2, 10, hgt // 2, DARK)
    for x in range(0, W, 40):
        block(d, x + 5, top + 20 + (x % 30), 10, 30, DARK)
    block(d, 0, HUD_Y - 20, W, 20, DIRT)
    if not hud:
        return bg
    # score bar
    block(d, 0, HUD_Y, W, H - HUD_Y, (0, 0, 0))
    small = font(26)
    d.text((40, HUD_Y + 20), "SHOT", font=small, fill=(88, 216, 84))
    for n in range(3):
        block(d, 130 + n * 24, HUD_Y + 22, 12, 24, (252, 252, 252))
    d.text((260, HUD_Y + 20), "HIT", font=small, fill=(88, 216, 84))
    for n in range(10):
        block(d, 330 + n * 34, HUD_Y + 24, 20, 20, (252, 252, 252) if n < 3 else (248, 56, 0))
    d.text((W - 280, HUD_Y + 20), "SCORE 001500", font=small, fill=(252, 252, 252))
    d.text((700, HUD_Y + 20), "CLICK TO PLAY", font=small, fill=(248, 56, 0))
    # title with a hard drop shadow, NES style
    for (dx, dy), col in (((6, 6), (0, 0, 0)), ((0, 0), (252, 252, 252))):
        d.text((80 + dx, 70 + dy), TITLE, font=font(84), fill=col)
        d.text((84 + dx // 2, 180 + dy // 2), SUBTITLE, font=font(34), fill=col)
    return bg


BG = background()


def duck_pos(t, s):
    x = (math.sin(2 * math.pi * t) + 1) / 2
    return int(80 + x * (W - 160 - s.width)), int(225 + 30 * math.sin(4 * math.pi * t))


def crosshair(f, i, s):
    """Red sight trailing the duck by a fixed phase, so the loop stays seamless."""
    lag = (i / N - 0.06) % 1
    cx, cy = duck_pos(lag, s)
    cx, cy = cx + s.width // 2, cy + s.height // 2
    d = ImageDraw.Draw(f)
    red = (248, 56, 0)
    d.ellipse([cx - 30, cy - 30, cx + 30, cy + 30], outline=red, width=6)
    for a, b in (
        ((cx - 46, cy - 3), (cx - 14, cy + 3)),
        ((cx + 14, cy - 3), (cx + 46, cy + 3)),
        ((cx - 3, cy - 46), (cx + 3, cy - 14)),
        ((cx - 3, cy + 14), (cx + 3, cy + 46)),
    ):
        d.rectangle([a, b], fill=red)


# 18x14 pixel hound (original art). d = dark ear, t = tan muzzle, n = nose, w = white chest
DOG_PAL = {
    "r": (216, 40, 0),
    "k": (0, 0, 0),
    "b": (172, 124, 0),
    "d": (136, 20, 0),
    "t": (252, 216, 168),
    "n": (0, 0, 0),
    "w": (252, 252, 252),
}
DOG_BODY = [
    "...........kkkk...",
    "..........kbbbbk..",
    ".........kbbkbbbk.",
    ".........kbbbbbtnk",
    "..k......kdbbbttk.",
    ".kbk.....kddkkkk..",
    ".kbbkkkkkbddbk....",
    "..kbbbbbbbbbbk....",
    "..kbbbbwwwbbbk....",
    "..kbbbwwwwbbk.....",
    "..kbbkkkkkbbk.....",
]
DOG_WALK1 = DOG_BODY + [".kbk.kk..kbk.kk...", ".kk..kbk.kk..kbk..", "......kk......kk.."]
DOG_WALK2 = DOG_BODY + ["...kbk..kbkkbk....", "...kbk..kbkkbk....", "...kk...kk.kk....."]
DOG_FACE = [
    "..kk..........kk..",
    ".kddk.kkkkkk.kddk.",
    ".kddkkbbbbbbkkddk.",
    ".kddkbbkbbkbbkddk.",
    "..kdkbbbbbbbbkdk..",
    "...kkbbttttbbkk...",
    ".....kbtnntbk.....",
    ".....kbttttbk.....",
    "......kkttkk......",
    ".....kbbkkbbk.....",
    "....kbbbbbbbbk....",
    "...kbbbwwwwbbbk...",
    "...kbbbwwwwbbbk...",
    "...kbbbbbbbbbbk...",
]
DOG_LAUGH1 = (
    DOG_FACE[:3]
    + [".kddkbkkbbkkbkddk."]
    + DOG_FACE[4:6]
    + [
        ".....kbtkktbk.....",
        ".....kbkwwkbk.....",
    ]
    + DOG_FACE[8:]
)
DOG_LAUGH2 = DOG_FACE[:3] + [".kddkbkkbbkkbkddk."] + DOG_FACE[4:]
# catch: mouth wide open (r = inside of the mouth) for a falling duck to drop into
DOG_CATCH = (
    DOG_FACE[:3]
    + [".kddkbkkbbkkbkddk."]
    + [DOG_FACE[4]]
    + [
        "...kkbtkkkktbkk...",
        ".....kkrrrrkk.....",
        ".....ktrrrrtk.....",
    ]
    + DOG_FACE[8:]
)


def dog_sprite(rows):
    img = Image.new("RGBA", (len(rows[0]) * PX, len(rows) * PX), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c in DOG_PAL:
                d.rectangle([x * PX, y * PX, x * PX + PX - 1, y * PX + PX - 1], fill=DOG_PAL[c])
    return img


def game_assets(out="build/game"):
    """Scene without HUD/title, grass foreground (sky made transparent) and a duck sheet."""
    os.makedirs(out, exist_ok=True)
    plain = background(hud=False).crop((0, 0, W, HUD_Y))
    plain.save(f"{out}/bg.png")
    diff = ImageChops.difference(plain, Image.new("RGB", plain.size, SKY)).convert("L")
    fg = plain.convert("RGBA")
    fg.putalpha(diff.point(lambda v: 255 if v else 0))
    fg.crop((0, HUD_Y - 190, W, HUD_Y)).save(f"{out}/fg.png")
    poses = [UP, MID, DOWN, HIT]
    cell = sprite(UP, False)
    sheet = Image.new("RGBA", (cell.width * (len(poses) + 1), cell.height), (0, 0, 0, 0))
    for n, rows in enumerate(poses):
        sheet.paste(sprite(rows, False), (n * cell.width, 0))
    sheet.paste(sprite(DOWN, False).transpose(Image.FLIP_TOP_BOTTOM), (len(poses) * cell.width, 0))
    sheet.save(f"{out}/duck.png")
    dogs = [DOG_WALK1, DOG_WALK2, DOG_FACE, DOG_LAUGH1, DOG_LAUGH2, DOG_CATCH]
    cw, ch = len(DOG_FACE[0]) * PX, len(DOG_FACE) * PX
    for rows in dogs:
        assert len(rows) == len(DOG_FACE) and all(len(r) == len(DOG_FACE[0]) for r in rows)
    dsheet = Image.new("RGBA", (cw * len(dogs), ch), (0, 0, 0, 0))
    for n, rows in enumerate(dogs):
        dsheet.paste(dog_sprite(rows), (n * cw, 0))
    dsheet.save(f"{out}/dog.png")


game_assets()
N = FPS * SECONDS
for i in range(N):
    t = i / N
    x = (math.sin(2 * math.pi * t) + 1) / 2  # 0..1..0 back and forth
    flip = math.cos(2 * math.pi * t) < 0  # face travel direction
    s = frame_sprite(i, flip)
    px = int(80 + x * (W - 160 - s.width))
    py = int(225 + 30 * math.sin(4 * math.pi * t))  # gentle bob
    f = BG.copy()
    f.paste(s, (px, py), s)
    if not custom:
        crosshair(f, i, s)
    f.save(f"{OUT}/f{i:04d}.png")
print(f"wrote {N} frames to {OUT}")
