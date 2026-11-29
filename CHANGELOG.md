# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.7.0] - 2026-11-29

### Changed

- `build.sh` now renders the card frames with HyperFrames (`scripts/hf_frames.py` renders `hyperframes/index.html` in headless Chrome); `dist/` rebuilt from it. Needs Node 22+. `FRAMES=python`, a custom sprite in `assets/sprite/`, or a missing `npx` falls back to the Pillow frames.

## [0.6.1] - 2026-11-29

### Added

- `hyperframes/`: the card as an HTML composition rendered by HyperFrames (pinned 0.9.100), an alternative to the Python frame generator. Not wired into `build.sh`.

## [0.6.0] - 2026-11-29

### Added

- Ducks fly faster every round, and the last three rounds send two ducks at once (13 ducks per game, 3 shots per round).
- Original arcade music loop during play and win/lose outro tunes; the dog barks before diving into the grass.
- Shot ducks drop into the dog's open mouth; he holds them there before ducking back down.

### Changed

- README links the plain site URL instead of `?v=4`.
- The Sound button now mutes through one master volume, so it silences music mid-play.

## [0.5.0] - 2026-11-28

### Added

- A pixel hound (original art) walks in, dives into the grass, holds up ducks you hit and laughs at misses.
- Original synthesized sounds (`game/sound.js`, WebAudio, no audio files): intro jingle, gunshot, falling whistle, got-it and laugh cues. A Sound on/off button remembers your choice.

## [0.4.1] - 2026-11-28

### Changed

- The card now advertises the game: a red crosshair tracks the duck, "CLICK TO PLAY" in the score bar, subtitle and og:description invite you to play.

## [0.4.0] - 2026-11-28

### Added

- Playable duck-shooting game on the site (`game/game.js`): click or tap the duck, 3 shots per duck, 10 ducks per round, score and hit tracker. Works with mouse and touch.
- `build.sh` exports the game art (`dist/game/bg.png`, `fg.png`, `duck.png`) from the same sprites as the card.

## [0.3.0] - 2026-11-28

### Changed

- Default card art is now an NES light-gun-style scene (sky, tree, tall grass, score bar) with a flapping pixel mallard. Original art, not game assets.
- Licensed under AGPL-3.0 (`LICENSE`).
- `card.webp` is now encoded losslessly with Pillow (frame-diffed): crisper and about 10x smaller.
- `dev` deploys to https://dev.animated-og-card.pages.dev/ with its own og URLs and no `noindex` header.

## [0.2.0] - 2026-11-28

### Added

- Discord autoplay: `functions/index.js` serves Discordbot an animated `og:image` instead of `og:video`.
- `MODE=autoplay|player` build option and `scripts/set_mode.py` for static hosts.
- Optional animated `card.avif` when ffmpeg has an AV1 encoder.
- Committed `dist/card.avif`, so `OG_IMAGE=avif` works on the live site.

## [0.1.0] - 2026-11-28

### Security

- Pin Pillow to 13.0.0 in `requirements.txt` (fixes CVE-2026-96640, CVE-2026-96778, CVE-2026-128066, CVE-2026-128067, GHSA-78g4-xqwv-q3g8).

### Added

- `VERSION` file and a documented release process in `CONTRIBUTING.md`.
- Animated README banner (`assets/readme/banner.gif`), built with the kit's own frame generator.
- `library/` documentation system with a knowledge doc for the card build pipeline.
- Contributor docs: `CONTRIBUTING.md`, `SECURITY.md`, this changelog, `.editorconfig`.
- GitHub issue and pull request templates, and `CODEOWNERS`.

[Unreleased]: https://github.com/g-baskin/animated-og-card/compare/v0.7.0...HEAD
[0.7.0]: https://github.com/g-baskin/animated-og-card/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/g-baskin/animated-og-card/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/g-baskin/animated-og-card/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/g-baskin/animated-og-card/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/g-baskin/animated-og-card/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/g-baskin/animated-og-card/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/g-baskin/animated-og-card/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/g-baskin/animated-og-card/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/g-baskin/animated-og-card/releases/tag/v0.1.0
