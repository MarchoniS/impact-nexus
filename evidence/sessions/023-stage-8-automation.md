# Session 023 · Verification automation

- **Date** · 1 December 2026
- **Interface** · Codex desktop on Windows
- **Starting point** · M8 evidence commit `dbed22d`
- **Developer direction** · “next step”, interpreted as approval to proceed with local M9 verification work.
- **Model and reasoning effort** · The runtime identifies the GPT‑6 family. The desktop variant and effort are pending developer confirmation. GPT‑6.2 Sol at Medium is recommended for the workflow and local verification.

## Work and observed results

| Command or action | Observed outcome |
| --- | --- |
| `git ls-remote` for the five versioned Actions and `actionlint` 1.7.12 | The pins resolved to the published release commits. Actionlint returned exit 0 for the workflow. |
| `python .github/scripts/check-evidence.py` | Passed on the repository. An isolated fixture correctly returned exit 1 for a broken link and malformed JSON, then exit 0 after both were corrected. |
| `python -m pip check` and `python -m pytest -q` | No broken requirements and 24 passing tests on the local engine test environment. |
| `composer validate --strict`, `npm run build`, `npm run check`, `npm run types:check`, Pint and PHPStan | Passed locally. Composer validation used the pinned 2.10.3 image. The frontend build retained its existing React compiler directive warning. |
| `php vendor/bin/phpunit` and isolated PostgreSQL rehearsal | Both the existing native test database and a fresh Docker PostgreSQL container using the workflow SQL passed 53 tests and 628 assertions. The fresh container used the dedicated `impact_nexus_test` role and was stopped afterwards. |
| `bash .github/scripts/compose-smoke.sh .local/stage-8/browser.json` and ShellCheck | ShellCheck passed. The first smoke attempt exited 56 on an initial connection reset and removed the temporary project's services. The bounded retry was widened to include that failure. The rerun passed the keyless synthetic workflow and axe check in local Edge. [Browser receipt](../test-results/023-ci-browser.json) |

## Outcome

M9 workflow configuration, local verification and failure evidence are ready for developer review. Hosted Ubuntu execution, Playwright-managed Chromium, and GitHub artifact upload still need the first approved GitHub run. This session worked with local Git history and a read-only lookup of public action release tags. [M9 checkpoint](../../docs/08-automate/STAGE_REVIEW.md)
