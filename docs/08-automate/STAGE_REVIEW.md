# Stage 8 — Automate · Milestone M9

**1 December 2026 · Local CI verification.** The developer approved the detailed M8 evidence at `a515629`, clearing the gate for M9. The earlier M9 session introduced the workflow at `71d9e5a`. The supplemental M8 review changed documentation and evidence only. [M8 decision](../07-deploy/STAGE_REVIEW.md#documentation-evidence-and-approval) · [M9 scope](../02-plan/ROADMAP.md)

## Workflow

The verification workflow runs on a push, a pull request, or manual dispatch. The jobs use Ubuntu 24.04 and repository read permissions. Actions are pinned to release commits, checkout persistence is disabled, and the workflow requires no repository secrets. [Workflow](../../.github/workflows/verification.yml) · [GitHub secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)

| Job | What it verifies |
| --- | --- |
| Laravel and frontend | Installs locked dependencies, builds the frontend, and runs lint, formatting, TypeScript, Pint, PHPStan and Laravel tests. A PostgreSQL service gives the tests their own database and login role. |
| Simulation engine and evidence | Installs Python’s locked test dependencies, checks dependency consistency and runs pytest. The evidence checker validates local Markdown link targets and parses JSON receipts. |
| Keyless Docker browser smoke | Starts a uniquely named Compose project and fresh database, then runs the existing synthetic school Playwright flow with Chromium and the mobile axe check. A successful run retains the browser receipt as a GitHub Actions artifact. |

## Local verification

- Actionlint accepted the workflow, ShellCheck accepted the Compose script, and all five pinned action commits resolved to their published tags.
- The frontend production build, lint, formatting, TypeScript, Pint and PHPStan passed. Laravel passed **53 tests and 628 assertions** on PostgreSQL. A separate run reproduced the workflow’s dedicated database role against a fresh PostgreSQL container and passed the same suite. The Python engine passed **24 tests** and its dependency check.
- The Docker smoke script initially returned a connection-reset error while the web container was starting. The script preserved the nonzero exit and cleaned up its containers and networks. After expanding the bounded readiness retries, it passed locally in Edge and wrote the receipt. The hosted job configures Playwright-managed Chromium. [Local browser receipt](../../evidence/test-results/023-ci-browser.json)
- The evidence checker passed on the repository and returned exit 1 for an isolated fixture with a broken link and malformed JSON. After both inputs were corrected, it returned exit 0. [Session 023](../../evidence/sessions/023-stage-8-automation.md)
- After explicit M8 approval, the same Docker smoke script passed on Windows with Playwright 1.65.1 and its managed Chrome Headless Shell 159.0.8154.6. The browser reopened the three-period shortage and both recoveries. Axe reported zero violations on the scanned 390 px comparison. Actionlint, ShellCheck and evidence validation also passed again. [Chromium receipt](../../evidence/test-results/025-m9-chromium.json) · [Session 025](../../evidence/sessions/025-m9-approval-recheck.md)

## Hosted verification and submission

**Decision requested** · Accept the M9 local automation evidence and authorise submission preparation. Hosted Ubuntu execution and artifact upload remain pending. The first hosted run requires a target GitHub repository and approval of the initial push. The approved local Docker release remains available for the demo. [Local release runbook](../07-deploy/LOCAL_RELEASE.md) · [Evidence Pack](../../evidence/README.md)
