# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Discord autoplay: `functions/index.js` serves Discordbot an animated `og:image` instead of `og:video`.
- `MODE=autoplay|player` build option and `scripts/set_mode.py` for static hosts.
- Optional animated `card.avif` when ffmpeg has an AV1 encoder.
- Committed `dist/card.avif`, so `OG_IMAGE=avif` works on the live site.
- Animated README banner (`assets/readme/banner.gif`), built with the kit's own frame generator.
- `library/` documentation system with a knowledge doc for the card build pipeline.
- Contributor docs: `CONTRIBUTING.md`, `SECURITY.md`, this changelog, `.editorconfig`.
- GitHub issue and pull request templates, and `CODEOWNERS`.
