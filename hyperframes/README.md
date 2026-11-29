# HyperFrames prototype of the card

An experiment: the same 4-second card written as an HTML composition and rendered by
[HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0, pinned to 0.9.100) instead of
`scripts/make_frames.py` + ffmpeg. It reuses the game art from `dist/game/` (copied into `assets/`).

```bash
cd hyperframes
npm run check                                   # lint, layout, contrast
npx --yes hyperframes@0.9.100 render -o renders/card.mp4 -f 24 --crf 23
```

Needs Node 22+, ffmpeg and Chrome (downloaded on first run). Output: 1200x630, 96 frames, 4 s, about 128 KB.
Not wired into `build.sh`: the Python pipeline stays the source of `dist/`.

Findings: matches the Python card's motion and layout (mean pixel difference about 10/255, mostly font
rendering); render takes about 50 s against a few seconds for Python; the contrast check flags white text on
the sky (it ignores the outline). The HUD's hit squares aren't reproduced yet.
