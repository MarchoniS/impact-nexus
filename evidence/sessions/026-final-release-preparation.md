# Session 026 · Final competition release preparation

- **Date** · 1 December 2026
- **Interface** · Codex desktop on Windows
- **Baseline** · Clean `master` at `0aa2852`. Git listed no remote. The developer authorised M9 acceptance review and local release preparation.
- **Model and effort** · The runtime identifies the GPT‑6 family. The exact displayed variant and selected effort are unverified. The brief recommends High. Higher effort fits this review because it reconciles eight stages, runtime and CI evidence, irreversible publication decisions, and security findings with different implications for a local demo and public hosting.
- **Deliverables** · Judge README, demonstration and walkthrough, lifecycle and judging matrices, release notes, verified local source package and publication gate. [Final review](../../docs/submission/STAGE_REVIEW.md)

## Observed verification

| Command or inspection | Result |
| --- | --- |
| `git status --short --branch`, `git show 0aa2852`, `git log`, `git fsck --full --no-reflogs` | Starting commit and existing lifecycle history were available. No integrity error was reported. Git reported dangling local objects outside the reachable release history. |
| `npm run build`, `npm run types:check`, `npm run check` | Passed production build, TypeScript, lint and formatting. The existing React compiler directive warning remained. |
| `php vendor/bin/pint --test`, `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress`, `php vendor/bin/phpunit` | Passed PHP format and static checks, plus 53 tests and 628 assertions on the isolated PostgreSQL test database. |
| `python -m pip check` and `python -m pytest -q` from `simulation-engine` | Dependency check passed and all 24 tests passed. Counts match the approved baseline. |
| `docker compose config --quiet`, Actionlint 1.7.12 and ShellCheck | All passed for the tracked workflow, shell and release model. Action references remain pinned. |
| `.github/scripts/compose-smoke.sh` with Playwright 1.65.1 and Chrome Headless Shell 159.0.8154.6 | The first build and startup succeeded and Chromium timed out navigating to registration. Repeating the same script from a clean `git archive` export of `0aa2852` on an independent port passed the keyless scenarios, saved evidence and 390 px axe scan. Both temporary stacks exited through the script cleanup. |
| `composer audit --locked --no-interaction`, `npm audit --package-lock-only`, `pip-audit -r requirements.lock` | No advisories were reported by these services for the audited application package locks. The Python check used pip-audit 2.10.1 in a disposable container. |
| Gitleaks 8.30.1 `git --log-opts=--all --redact=100` | A network-disabled scanner checked a local bare copy of reachable Git history. The sanitized result had zero candidates. The separate identity inspection counted one author/committer email outside GitHub’s no-reply namespace. No private address is reproduced here. |
| Tracked file and visual evidence inspection | Environment templates were tracked. Local environment files, generated dependencies, database dumps and logs were excluded. Screened 31 evidence screenshots and linked existing synthetic captures in the judge README. Composer metadata lists MIT and the project-wide notice still requires the developer’s confirmation. |
| Trivy 0.76.2 `image --input` on tagged image exports | High/critical rows were 226/5 for web, 100/2 for engine and 141/4 for database. The result flags package advisories. Production reachability, fixes and mitigations need separate review. The earlier export attempt against an old container image ID failed because Docker could no longer resolve that image; the rehearsal tags exported and scanned successfully. [Sanitized receipt](../test-results/026-final-verification.json) |

## Source and judging review

Checked the original roadmap, stage approval records and first-party organiser page. The rubric weights were supplied by the developer. The publicly accessible organiser page did not establish the entrant’s exact deadline, form or runnable-release rule, so those remain confirmation items. [Organiser FAQ](https://www.geeksforgeeks.org/build-with-codex#faq)

The local repository has no remote. The developer’s decision is required for the target, public author identity, project license, push and tag. The [final report](../../docs/submission/STAGE_REVIEW.md) contains the exact commands and acceptance checklist. The versioned runnable source archive can be generated from the preparation commit using `git archive`; the final archive is checked for expected tracked inputs and ignored runtime exclusions.
