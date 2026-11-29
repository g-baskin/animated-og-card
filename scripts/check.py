"""Quality checks for a built card. Exits non-zero if any check fails.
  1. Frame 0 of card.mp4 matches card.png, the poster (what apps without animation show)
  2. Loop is seamless: last frame is close to first frame
  3. File sizes stay inside budgets (Apple caps preview assets at 10 MB total);
     card.avif is optional (only built when ffmpeg has an AV1 encoder)
Usage: python3 scripts/check.py [dist_dir]"""

import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops, ImageStat

D = sys.argv[1] if len(sys.argv) > 1 else "dist"
OPTIONAL = {"card.avif": 1_000_000}
BUDGET = {"card.mp4": 2_000_000, "card.png": 200_000, "card.webp": 1_500_000, "card.gif": 1_500_000}
FRAME0_MAX = 3.0  # mean abs pixel diff (0-255) allowed between poster and video frame 0
LOOP_MAX = 12.0  # allowed diff between last and first video frame
failed = False


def report(ok, msg):
    global failed
    failed |= not ok
    print(("PASS " if ok else "FAIL ") + msg)


def diff(a, b):
    a, b = a.convert("RGB"), b.convert("RGB").resize(a.size)
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def frame(video, which, out):
    if which == "first":
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-frames:v", "1", out]
    else:  # last frame
        cmd = [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-sseof",
            "-0.5",
            "-i",
            video,
            "-update",
            "1",
            "-q:v",
            "1",
            out,
        ]
    subprocess.run(cmd, check=True)
    return Image.open(out)


mp4, png = os.path.join(D, "card.mp4"), os.path.join(D, "card.png")
with tempfile.TemporaryDirectory() as tmp:
    if os.path.exists(mp4) and os.path.exists(png):
        first = frame(mp4, "first", f"{tmp}/first.png")
        last = frame(mp4, "last", f"{tmp}/last.png")
        d0 = diff(Image.open(png), first)
        report(d0 <= FRAME0_MAX, f"frame 0 matches poster (diff {d0:.2f} <= {FRAME0_MAX})")
        dl = diff(first, last)
        report(dl <= LOOP_MAX, f"loop seam is smooth (last vs first diff {dl:.2f} <= {LOOP_MAX})")
    else:
        report(False, "card.mp4 and card.png both required")

total = 0
for name, limit in BUDGET.items():
    p = os.path.join(D, name)
    if os.path.exists(p):
        size = os.path.getsize(p)
        total += size
        report(size <= limit, f"{name} {size/1e6:.2f} MB <= {limit/1e6:.2f} MB")
    else:
        report(False, f"{name} is missing")
for name, limit in OPTIONAL.items():
    p = os.path.join(D, name)
    if os.path.exists(p):
        size = os.path.getsize(p)
        total += size
        report(size <= limit, f"{name} {size/1e6:.2f} MB <= {limit/1e6:.2f} MB")
    else:
        print(f"SKIP {name} not built (optional)")
report(total <= 10_000_000, f"total assets {total/1e6:.2f} MB <= 10 MB (Apple limit)")
sys.exit(1 if failed else 0)
