# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/g-baskin/animated-og-card/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/g-baskin/animated-og-card/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/g-baskin/animated-og-card/releases/tag/v0.1.0
