# Card Build Pipeline

> Category: Architecture | Version: 1.0 | Date: November 2026 | Status: Active

For anyone changing the scripts in `scripts/` or the page in `index.html`: how a title and subtitle become four preview files, how they are checked, and why each rule exists.

**Related:**
- [`../../../../README.md`](../../../../README.md): user-facing build and publish steps
- [`../../../../docs/competitor-research.md`](../../../../docs/competitor-research.md): how other tools handle animated previews

---

## Why this exists

Link previews are rendered by each chat app, and the apps disagree. Discord plays `og:video` (and an animated `og:image`), iMessage plays the video only if the host answers byte-range requests, and Facebook, X and Android Google Messages show a still. So the kit builds one animation in several formats and makes the still good enough to stand alone. Every rule below protects one of those app behaviours.

## Overview

```mermaid
flowchart LR
    A["build.sh Title Subtitle"] --> B["make_frames.py"]
    B --> C["build/frames/f0000..f0095.png"]
    C --> D["card.png (frame 0)"]
    C --> E["card.mp4 (H.264)"]
    C --> F["card.webp"]
    C --> G["card.gif"]
    D & E & F & G --> H["check.py dist"]
    I["loop_clip.sh clip.mp4"] --> E
    I --> D
    J["index.html og tags"] --> K["deployed page"]
    K --> L["check_live.sh URL"]
```

There are two ways in. `build.sh` draws an animation from scratch; `loop_clip.sh` takes an existing clip. Both write to `dist/`, which is committed so a static host can serve it directly.

## Frame generation: `scripts/make_frames.py`

The script draws a 1200x630 card (the Open Graph size) at 24 fps for 4 seconds, so 96 frames go to `build/frames/f%04d.png`. It uses paths relative to the working directory, so run it from the repo root; `build.sh` does this by changing into the repo root first.

The background is drawn once: a banded "retro" sky, a grass strip, then the title (84 px) and subtitle (34 px). The font is DejaVu Sans Bold on Linux or Arial Bold on macOS, falling back to Pillow's default font.

A sprite moves on top. Its horizontal position is `(sin(2πt) + 1) / 2`, which goes there and back once per loop, and it flips to face the way it is moving when `cos(2πt) < 0`. A small vertical bob uses `sin(4πt)`. Because every motion term completes whole cycles over `t` from 0 to 1, the last frame flows into the first: the loop is seamless by construction, not by luck.

The sprite is the built-in 12x10 pixel bird (two wing poses, swapped every 4 frames) unless PNG files exist in `assets/sprite/`. Any PNGs there replace the bird. They are sorted by name, cycled every 4 frames, and scaled with nearest-neighbour by `PX / 2` (5x) to keep pixel art crisp.

Tunables live at the top of the file: `W`, `H`, `FPS`, `SECONDS`, `PX`, and the palette `PAL`.

## Encoding: `scripts/build.sh`

`build.sh` wipes and recreates `build/`, runs the frame generator, then:

| Output | How | Why |
| --- | --- | --- |
| `card.png` | copy of `f0000.png` | Still-only apps show this, so it must equal video frame 0 |
| `card.mp4` | libx264, `yuv420p`, CRF 23, `+faststart` | `yuv420p` plays everywhere; `faststart` lets players start before the whole file downloads |
| `card.webp` | libwebp, quality 75, infinite loop | Animated `og:image` option for Discord |
| `card.gif` | 12 fps, 600 px wide, palettegen/paletteuse | Smallest widely supported animation; nearest-neighbour scaling keeps pixels sharp |

It finishes by running `python3 scripts/check.py dist`, so a build that breaks a rule fails loudly.

## Looping a clip: `scripts/loop_clip.sh`

For a recorded or AI-generated clip, the script crops and scales it to 1200x630 at 30 fps, then crossfades the clip's end into its start (`xfade`, default 1 second) so the result loops cleanly. The poster `card.png` is pulled from frame 0 of the new video, which keeps the poster rule true. It needs `ffprobe` to read the clip length.

## Quality gate: `scripts/check.py`

`check.py [dist_dir]` (default `dist`) exits non-zero if any check fails:

1. **Poster matches frame 0.** Mean absolute pixel difference between `card.png` and the first video frame must be at most 3.0 (0-255 scale). Small differences come from video compression.
2. **Seamless loop.** The difference between the last and first video frames must be at most 12.0.
3. **Size budgets.** `card.mp4` 2 MB, `card.png` 200 KB, `card.webp` 1.5 MB, `card.gif` 1.5 MB, and all four together under 10 MB, which is Apple's cap for preview assets.

## Publishing: `index.html`

The page carries the Open Graph tags. Three rules matter:

- `og:type` stays `video.other`. Discord ignores `og:video` otherwise.
- Every `BASE_URL` placeholder is replaced with the live https address at deploy time. Preview bots need absolute https URLs.
- `og:image` points at the still by default. Switching it to `card.webp` animates the preview in Discord without video.

Apps cache previews hard, so changed art needs new file names or a `?v=` query string.

## Live check: `scripts/check_live.sh`

`check_live.sh URL` fetches the deployed page with a Facebook crawler user agent and checks that `og:type` is a video type, that `og:image` and `og:video` are absolute https, that no `BASE_URL` remains, that the files are served with image and `video/mp4` content types, and that a `Range: bytes=0-1` request returns `206`. Without the `206`, iMessage falls back to the still.

## Requirements

Python 3 with Pillow, plus system `ffmpeg` and `ffprobe`. There is no dependency manifest and no test suite beyond `check.py`, `check_live.sh` and `shellcheck` on the shell scripts.
