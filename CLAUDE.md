<!-- gg:init:start -->
animated-og-card: a starter kit that builds animated link-preview cards (PNG/WebP/GIF/MP4) for Open Graph tags.
- There is no pytest suite or pyproject here, whatever the parent AGENTS.md says. The checks are `python3 scripts/check.py dist` (it runs at the end of `scripts/build.sh`) and `scripts/check_live.sh URL` for a deployed page.
- Files in `dist/` are committed build output. Regenerate them with `./scripts/build.sh "Title" "subtitle"` (or `scripts/loop_clip.sh` for a custom clip) instead of editing them by hand. Every build wipes `build/`.
- Run `scripts/make_frames.py` from the repo root. It uses relative paths (`build/frames`, `assets/sprite/*.png`), and any PNG in `assets/sprite/` replaces the built-in duck.
- `card.png` must match frame 0 of `card.mp4`, and the last frame must loop back to the first. Apps that only show stills display the poster. check.py enforces this, plus size budgets (total under 10 MB, Apple's cap).
- In `index.html`, keep `og:type` as `video.other` because Discord won't play the video otherwise. Discord gets a deliberate exception: `functions/index.js` rewrites the page for the `Discordbot` UA to an animated `og:image` with no video (`lib/og_tags.js`, tested by `node --test 'lib/*.test.js'`). `scripts/set_mode.py` does the same rewrite for static hosts; keep the two in sync. The `BASE_URL` placeholders stay until deploy, and live og URLs must be absolute https.
- The page body is a canvas game (`game/game.js`, sounds in `game/sound.js` via WebAudio; the dog and duck sprites are original art in `make_frames.py`, keep them that way) using `dist/game/*.png`, which `make_frames.py` exports; the deploy copies `game/` alongside `dist/`.
- Card frames are rendered by HyperFrames (`scripts/hf_frames.py` + `hyperframes/index.html`, pinned 0.9.100; keep its duck path in step with `make_frames.py`, which remains the `FRAMES=python` fallback and the source of the game sprites).
- Needs Node 22+ for HyperFrames, plus system `ffmpeg`/`ffprobe` and Pillow. No dependency manifest exists.
<!-- gg:init:end -->
