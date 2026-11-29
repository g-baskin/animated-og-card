# HyperFrames card

The card as an HTML composition, rendered by [HyperFrames](https://github.com/heygen-com/hyperframes)
(Apache-2.0, pinned to 0.9.100). `scripts/build.sh` calls `scripts/hf_frames.py`, which copies this folder to
`build/hf`, fills in the title and subtitle, copies the sprites from `build/game/` and renders a PNG sequence
into `build/frames`. Edit `index.html` to change the card's look.

```bash
npm run check    # lint, layout, contrast (from this folder)
npm run dev      # live preview
```

Needs Node 22+, ffmpeg and Chrome (downloaded on first run). `assets/` is a copy of `dist/game/` for previews.
