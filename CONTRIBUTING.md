# Contributing to animated-og-card

Thanks for helping improve this project. This page covers what you need before opening a pull request.

## Before you start

- Search open issues and pull requests before starting substantial work, so two people don't build the same thing.

## Development setup

You need Python 3 with Pillow, plus `ffmpeg` and `ffprobe` on your PATH.

```bash
git clone https://github.com/g-baskin/animated-og-card.git
cd animated-og-card
pip install pillow
./scripts/build.sh "My Project" "github.com/you/my-project"
```

See the [README](README.md) for publishing and custom sprites. Files in `dist/` are committed build output: regenerate them with `scripts/build.sh` or `scripts/loop_clip.sh`, never edit them by hand.

## Branching and commits

- Branch off `main` for every change. Name branches `feature/<short-description>` (e.g. `feature/add-sprite-scaling`).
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

## Reporting bugs and requesting features

Use the [issue templates](.github/ISSUE_TEMPLATE). Do not report security problems as public issues: see [SECURITY.md](SECURITY.md).
