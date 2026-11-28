# Repository health audit - 2026-11-28 - g-baskin/animated-og-card

**Data collection:** mode 1, local clone of `feature/get-started-baseline` (uncommitted) plus read-only `gh api` calls (repo, branches, branch protection, rulesets, community profile). No settings were changed.
**Repository:** private, default branch `main`, single branch on origin.

## Scores

Scores are 0-10 per dimension. "Before" is `main` at 28d9e94; "after" is this branch once merged.

| # | Dimension | Weight | Before | After | Evidence |
|---|---|---|---|---|---|
| 1 | Branch protection / rulesets | 20% | 0 | 0 | `branches/main/protection` returns 404 "Branch not protected"; 0 rulesets |
| 2 | Commit quality | 15% | 2 | 2 | 5 commits, clear but not Conventional Commits (e.g. "Add pricing strategy doc") |
| 3 | CODEOWNERS coverage | 15% | 0 | 8 | `.github/CODEOWNERS`: `*` and `/.github/` owned by @g-baskin; not enforced until branch protection requires Code Owner review |
| 4 | CI workflow density | 15% | 0 | 0 | No `.github/workflows/` |
| 5 | Docs presence | 10% | 5 | 8 | README present; CONTRIBUTING, SECURITY, CHANGELOG added; no LICENSE (owner accepted this in the docs checklist) |
| 6 | Repository settings | 10% | 4 | 4 | No description or topics; `delete_branch_on_merge: false`; merge, squash and rebase all allowed |
| 7 | Issue/PR templates | 8% | 0 | 9 | Bug, feature and PR templates added |
| 8 | .gitignore coverage | 7% | 5 | 5 | Ignores `build/` and `.DS_Store` only; no `__pycache__/`, `.venv/`, `.env` |

**Overall:** before 16%, after 38% (full coverage, all eight dimensions assessed). GitHub's community profile reported `health_percentage: 14` before this change; re-check it after merge.

## Branching strategy (qualitative)

A single `main` branch with feature branches in worktrees, per the owner's workflow, fits a solo maintainer. It only protects `main` by convention until a ruleset exists.

## Ranked remediation (impact / effort)

1. **Deferred by owner (2026-11-28).** **High, 2 min: add a ruleset on `main`** requiring a pull request and blocking force pushes and deletion (Settings > Rules > Rulesets). Branch protection on private repos needs a paid GitHub plan; if unavailable, record it as accepted.
2. **Deferred by owner (2026-11-28): no CI for now.** **Medium, 30 min: add a CI workflow** that installs ffmpeg and Pillow and runs `shellcheck -S warning scripts/*.sh` and `python3 scripts/check.py dist`. Hand off to `ci-release-stinger`.
3. **Low, 1 min: turn on "Automatically delete head branches"** and choose one merge method (Settings > General).
4. **Description done 2026-11-28; topics still open.** **Low, 1 min: add a repo description and topics** (e.g. `open-graph`, `link-preview`, `ffmpeg`).
5. **Low, 1 min: extend `.gitignore`** with `__pycache__/`, `.venv/`, `.env`.
6. **Low, ongoing: use Conventional Commits** for new commits, as `CONTRIBUTING.md` now asks.

## Not checked

Secret scanning and push protection status (the repo API returned `security_and_analysis: null`, which usually means the plan does not expose it), Actions permissions, collaborator access, and git history contents.
