# Contributing to animated-og-card

Thanks for helping improve this project. This page covers what you need before opening a pull request.

## Before you start

- Search open issues and pull requests before starting substantial work, so two people don't build the same thing.

## Development setup

You need Python 3 with Pillow, plus `ffmpeg` and `ffprobe` on your PATH.

```bash
git clone https://github.com/g-baskin/animated-og-card.git
cd animated-og-card
pip install -r requirements.txt
./scripts/build.sh "My Project" "github.com/you/my-project"
```

See the [README](README.md) for publishing and custom sprites. Files in `dist/` are committed build output: regenerate them with `scripts/build.sh` or `scripts/loop_clip.sh`, never edit them by hand.

## Branching and commits

- Branch off `dev` for every change and open pull requests into `dev`; `dev` is merged into `main` for releases. Name branches `feature/<short-description>` (e.g. `feature/add-sprite-scaling`).
- Write commit messages in [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) format: `<type>[optional scope]: <description>`. Common types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `chore`, `ci`.
- Mark breaking changes with `!` before the colon (`feat!: ...`) or a `BREAKING CHANGE:` footer.
- Keep commits focused.

## Before opening a pull request

Run the local checks:

```bash
./scripts/lint.sh   # shellcheck, ruff check, ruff format --check, mypy
python3 scripts/check.py dist
```

`check.py` confirms the poster matches frame 0 of the video, the loop is seamless, and the files fit the size budgets. Both must pass. After deploying, `./scripts/check_live.sh https://your-site/` checks the live page.

## Pull requests

- Fill out every section of the [pull request template](.github/PULL_REQUEST_TEMPLATE.md).
- Keep pull requests small and single-purpose.
- Link the issue it closes, if any.
- Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for notable changes.

## Releasing

The version lives in `VERSION` and follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html): patch for fixes, minor for features, major for breaking changes.

1. On a branch from `dev`, bump `VERSION` and move the `Unreleased` entries in [CHANGELOG.md](CHANGELOG.md) into a new dated section. Update the compare links at the bottom.
2. Merge into `dev`, then merge `dev` into `main`.
3. Tag `main` and publish the release:

   ```bash
   git tag -a v$(cat VERSION) -m "v$(cat VERSION)"
   git push origin v$(cat VERSION)
   gh release create v$(cat VERSION) --notes-from-tag
   ```

## Reporting bugs and requesting features

Use the [issue templates](.github/ISSUE_TEMPLATE). Do not report security problems as public issues: see [SECURITY.md](SECURITY.md).
