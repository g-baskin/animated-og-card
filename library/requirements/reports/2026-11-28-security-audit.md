# Security audit - 2026-11-28 - feature/get-started-baseline

## Executive summary

- Scope: files added by Get Started: `library/`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `.editorconfig`, `.github/CODEOWNERS`, `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE.md`, `wasp-nest.lock`. No code, scripts or `dist/` assets changed.
- Coverage: reduced. The skill's catalog targets SvelteKit, Drizzle, WorkOS, Stripe and Vercel; this repo is Python and shell scripts plus a static page, so only the secrets, PII, supply-chain and documentation-accuracy surfaces apply.
- Findings: 0 Critical, 0 High, 1 Medium (fixed), 1 Low
- Ship Gate status: cleared to proceed to quality-stinger

## Surface coverage checklist

### SvelteKit attack surface
Not applicable: no SvelteKit code.

### Authorization and tenancy (Drizzle / Neon)
Not applicable: no database or auth.

### Secrets and environment
None detected. Sweep for API keys, tokens, passwords, private keys, AWS/GitHub/Stripe key prefixes, personal email addresses and local home paths across all added files returned no matches. `wasp-nest.lock` holds only schema, timestamp, playbook name and knowledge status.

### Webhooks and third-party intake
Not applicable.

### Dependencies and supply chain
None detected. No dependency manifests, lockfiles or CI workflows were added; the Node CI, CodeQL and Dependabot templates were deliberately left out.

### Headers and transport
Not applicable to this change (no hosting config added).

### AI-generated code patterns
None detected. No executable code added; no `<script>`, `javascript:` or inline event handlers in the Markdown.

### PII and logging hygiene
None detected. The bug template warns reporters not to paste secrets.

## Findings detail

### [MEDIUM] SECURITY.md pointed to an unavailable reporting channel

- **Location:** `SECURITY.md:11`
- **Surface:** Secrets and environment (vulnerability disclosure)
- **Evidence:** the policy sent reporters to GitHub private vulnerability reporting. `gh api repos/g-baskin/animated-og-card/private-vulnerability-reporting` returned 404 and the repository is private, so the link would fail when someone needed it.
- **Fix applied:** reporters now contact @g-baskin directly, with the private advisory link kept as an option if the repo goes public and the feature is enabled.

### [LOW] Bug template calls the tracker public

- **Location:** `.github/ISSUE_TEMPLATE/bug_report.md:38`
- **Evidence:** "this tracker is public" while the repo is private.
- **Decision:** left as is; the warning not to paste secrets stays correct and the repo may become public.

## Re-evaluation

After the Medium fix, the secrets sweep was re-run on all added files (no matches) and `SECURITY.md` was re-read: it no longer depends on the unavailable feature.

## Next step

Cleared to proceed to quality-stinger. Not checked: existing scripts, `index.html`, `docs/`, git history, and GitHub repository settings beyond the private-vulnerability-reporting endpoint.
