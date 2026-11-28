# animated-og-card

![Pixel bird flying across an animated-og-card banner](assets/readme/banner.gif)

Starter kit for **animated link-preview cards**: the card that pops up when you paste a URL into Discord, iMessage, Slack, etc.

Most apps only show a still image, so this builds three versions and lets each app pick what it supports:

| File | Used by | Moves? |
|---|---|---|
| `dist/card.png` | Everyone (the **poster**: static `og:image` every app understands) | No |
| `dist/card.webp` / `card.gif` | Discord, if set as `og:image` | Yes |
| `dist/card.mp4` | Discord, iMessage (`og:video`) | Yes |

Facebook/Messenger, X, and Android Google Messages will show the poster, so **frame 0 is designed to look good on its own.**

## Build

Requires Python 3 + Pillow and ffmpeg.

```bash
pip install -r requirements.txt
./scripts/build.sh "My Project" "github.com/g-baskin/my-project"
```

Outputs land in `dist/`.

## Use your own character

Drop numbered PNG frames (e.g. a 16- or 32-px sprite walk cycle from Aseprite) into `assets/sprite/`:

```
assets/sprite/walk_01.png
assets/sprite/walk_02.png
...
```

The builder scales them up with nearest-neighbor (keeps pixels crisp), loops through them, and moves the sprite back and forth, flipping it to face the direction of travel. With no frames there, it uses the built-in placeholder bird.

Tweak motion, speed, and layout in `scripts/make_frames.py` (`FPS`, `SECONDS`, `PX`, path math).

## Publish

1. Host the repo as a static site (GitHub Pages, Cloudflare Pages, Netlify).
   Note: GitHub Pages on a **private** repo needs a paid GitHub plan; Cloudflare Pages works free with private repos.
2. In `index.html`, replace every `BASE_URL` with your live URL (absolute HTTPS URLs are required).
3. Share the **page URL**, not the bare GitHub repo URL. GitHub's own repo cards are always static.

## Test

- Send the link to yourself in Discord and iMessage.
- Apps cache previews hard: when you change the art, rename the files (`card-v2.mp4`) or add `?v=2` to the URLs.
- For Discord animation without video, change `og:image` to `card.webp`.

## Quality checks

```bash
python3 scripts/check.py            # frame 0 = poster, seamless loop, size budgets
./scripts/check_live.sh https://your-site/   # after deploy: og:type, https URLs, content types, byte-range 206
```

`check_live.sh` catches the two silent failures: Discord ignores `og:video` unless `og:type` is `video.other`, and iMessage falls back to the poster if the host doesn't answer Range requests with `206`.

## Loop any clip

Have a recorded or AI-generated clip instead of a sprite? Make it loop seamlessly and get a matching poster:

```bash
./scripts/loop_clip.sh my-clip.mp4 1 dist   # 1-second crossfade from end into start
```

See `docs/` for competitor research and pricing.
