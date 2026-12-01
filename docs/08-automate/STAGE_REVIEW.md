# Stage 8 — Automate · Milestone M9

**1 December 2026 · Local CI verification.** The developer replied “next step” to the M8 decision request. This session interpreted that direction as approval to proceed with local verification automation. [M8 evidence](../07-deploy/STAGE_REVIEW.md) · [M9 scope](../02-plan/ROADMAP.md)

The later detailed M8 brief restored the M8 approval gate. This page keeps the results observed in the earlier M9 session. Further workflow and submission work waits for the [M8 completion decision](../07-deploy/STAGE_REVIEW.md#documentation-evidence-and-approval).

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

## Hosted verification and submission

The repository has no GitHub remote, so no hosted workflow run, badge or artifact URL exists. The next checkpoint is approval of the automation evidence and submission preparation. A hosted run can be observed after the developer authorises the target repository and initial push. The local Docker release remains available for the demo. [Local release runbook](../07-deploy/LOCAL_RELEASE.md) · [Evidence Pack](../../evidence/README.md)
