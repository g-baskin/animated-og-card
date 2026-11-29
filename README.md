# animated-og-card

[![Animated OG Card: a pixel mallard flying over tall grass, NES light-gun style](dist/card.gif)](https://animated-og-card.pages.dev/)

**Live demo:** <https://animated-og-card.pages.dev/>. Paste it into Discord or iMessage to see the card move.

Starter kit for **animated link-preview cards**: the card that pops up when you paste a URL into Discord, iMessage, Slack, etc.

Most apps only show a still image, so this builds three versions and lets each app pick what it supports:

| File | Used by | Moves? |
|---|---|---|
| `dist/card.png` | Everyone (the **poster**: static `og:image` every app understands) | No |
| `dist/card.webp` / `card.gif` | Discord, if set as `og:image` | Yes |
| `dist/card.mp4` | Discord, iMessage (`og:video`) | Yes |

Facebook/Messenger, X, and Android Google Messages will show the poster, so **frame 0 is designed to look good on its own.**

## Build

Requires Python 3 + Pillow, ffmpeg and Node 22+ (for HyperFrames).

```bash
pip install -r requirements.txt
./scripts/build.sh "My Project" "github.com/g-baskin/my-project"
```

Outputs land in `dist/`.

## Autoplay

Discord shows `og:video` behind a play button. To make the card loop on its own in Discord while iMessage/Telegram keep the MP4:

- **Cloudflare Pages (default):** `functions/index.js` serves Discord (`Discordbot` user agent) the same page with `og:type=website`, an animated `og:image` (`dist/card.webp`) and no `og:video` tags. Everyone else gets `index.html` unchanged; responses carry `Vary: User-Agent`. Set the Pages env var `OG_IMAGE=avif` or `gif` to pick another file. Delete `functions/index.js` to roll back.
- **Static hosts without Functions:** choose one tag set for everyone:

```bash
MODE=autoplay ./scripts/build.sh "My Project" "subtitle"   # animated og:image, no video
MODE=player   ./scripts/build.sh "My Project" "subtitle"   # og:video (the default tags)
python3 scripts/set_mode.py index.html autoplay avif       # switch without rebuilding
```

`card.avif` (much smaller than webp) is built when ffmpeg has `libsvtav1` or `libaom-av1`; otherwise the build warns and skips it. Discord caches previews for about 30 minutes, so test with `?v=2` on the URL. Check what Discord gets with:

```bash
curl -s -A 'Mozilla/5.0 (compatible; Discordbot/2.0)' https://your-site/ | grep og:
```

## Play

The site itself is a small duck-shooting game: click or tap the ducks, 3 shots per round, 10 rounds. Ducks fly faster each round and the last three rounds send two at once. A hound walks in, barks, catches shot ducks in his mouth and laughs at misses. Music and sounds are original and synthesized in `game/sound.js` (Sound on/off button). The game lives in `game/game.js` and draws art that `build.sh` exports to `dist/game/` from the same sprites as the card. Link previews stay the animated card; chat apps can't run games.

## Use your own character

Drop numbered PNG frames (e.g. a 16- or 32-px sprite walk cycle from Aseprite) into `assets/sprite/`:

```
assets/sprite/walk_01.png
assets/sprite/walk_02.png
...
```

The builder scales them up with nearest-neighbor (keeps pixels crisp), loops through them, and moves the sprite back and forth, flipping it to face the direction of travel. With no frames there, it uses the built-in pixel duck in an NES light-gun-style scene (original art, not game assets).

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

## HyperFrames

The card is rendered by [HyperFrames](https://github.com/heygen-com/hyperframes): `build.sh` fills the title and subtitle into `hyperframes/index.html`, renders it frame by frame in headless Chrome, and encodes the frames to PNG/MP4/WebP/GIF/AVIF. Edit the card's look in that HTML file. Needs Node 22+ (Chrome downloads on first run). `FRAMES=python ./scripts/build.sh ...` uses the older Pillow renderer instead, which also takes over when you add your own sprite to `assets/sprite/` or `npx` is missing.

## License

[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only).
