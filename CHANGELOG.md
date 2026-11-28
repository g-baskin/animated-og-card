# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security

- Pin Pillow to 13.0.0 in `requirements.txt` (fixes CVE-2026-96640, CVE-2026-96778, CVE-2026-128066, CVE-2026-128067, GHSA-78g4-xqwv-q3g8).

### Added

- Animated README banner (`assets/readme/banner.gif`), built with the kit's own frame generator.
- `library/` documentation system with a knowledge doc for the card build pipeline.
- Contributor docs: `CONTRIBUTING.md`, `SECURITY.md`, this changelog, `.editorconfig`.
- GitHub issue and pull request templates, and `CODEOWNERS`.
