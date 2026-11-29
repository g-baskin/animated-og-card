"""Render the card's frames with HyperFrames (HTML -> PNG sequence) into build/frames.
Run after make_frames.py, which exports the sprites the composition uses (build/game).
Usage: python3 scripts/hf_frames.py "Title" "subtitle"   (from the repo root)"""

import glob
import html
import os
import re
import shutil
import subprocess
import sys

HF_VERSION = "0.9.100"  # keep in step with hyperframes/package.json
SRC, WORK, OUT = "hyperframes", "build/hf", "build/frames"
title = sys.argv[1] if len(sys.argv) > 1 else "My Project"
subtitle = sys.argv[2] if len(sys.argv) > 2 else "github.com/you/my-project"

shutil.rmtree(WORK, ignore_errors=True)
os.makedirs(f"{WORK}/assets")
for name in ("hyperframes.json", "meta.json", "package.json"):
    shutil.copy(f"{SRC}/{name}", f"{WORK}/{name}")
for name in ("bg.png", "fg.png", "duck.png"):
    shutil.copy(f"build/game/{name}", f"{WORK}/assets/{name}")

page = open(f"{SRC}/index.html", encoding="utf-8").read()
for elem_id, text in (("title", title), ("subtitle", subtitle)):
    pattern = re.compile(rf'(<(?:h1|p) id="{elem_id}"[^>]*>)[^<]*(</(?:h1|p)>)')
    found = pattern.search(page)
    if not found:
        sys.exit(f"error: #{elem_id} not found in {SRC}/index.html")
    page = page[: found.start()] + found[1] + html.escape(text) + found[2] + page[found.end() :]
open(f"{WORK}/index.html", "w", encoding="utf-8").write(page)

env = dict(os.environ, DO_NOT_TRACK="1", HYPERFRAMES_SKIP_SKILLS="1")
cmd = ["npx", "--yes", f"hyperframes@{HF_VERSION}", "render"]
cmd += ["--format", "png-sequence", "-f", "24", "-o", "seq"]
run = subprocess.run(cmd, cwd=WORK, env=env, capture_output=True, text=True)
if run.returncode != 0:
    sys.exit(f"error: hyperframes render failed\n{run.stdout[-2000:]}\n{run.stderr[-2000:]}")

frames = sorted(glob.glob(f"{WORK}/seq/*.png"))
if not frames:
    sys.exit("error: hyperframes wrote no frames")
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
for i, path in enumerate(frames):
    shutil.move(path, f"{OUT}/f{i:04d}.png")
print(f"hyperframes {HF_VERSION}: wrote {len(frames)} frames to {OUT}")
