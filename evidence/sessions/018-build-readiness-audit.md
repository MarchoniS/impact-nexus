# Session 018 · Nexus Recovery acceptance and Build readiness audit

- **Date** · 30 November 2026
- **Application** · Codex desktop on Windows
- **Baseline** · `7a8a322` for the approval record and `adcbf78` for the previously accepted implementation.
- **Objective** · Verify all assigned Build milestones against the original roadmap, independently exercise the saved shortage and recovery workflow, and present the next human decision.
- **Developer direction** · Correct confirmed defects that block existing acceptance criteria. Preserve milestone order and stop before advancing to the next stage. Earlier Milestone 4.5 approval remains recorded in Session 017. Final Build acceptance awaits a developer response.

## Model and capabilities

The runtime identified the GPT‑6 family. The exact displayed model and actual reasoning effort remain pending confirmation. The developer's brief recommended High for cross-stack recovery constraints, independent numerical verification and roadmap analysis. GPT‑6.2 Sol at High is recommended for the next integration-heavy stage.

Codex used repository and Git inspection, a source check against the organiser site, a focused reproduction, Python and frontend edits, local PHP and Python verification, and Playwright with installed Edge. The audit used a separate loopback app and engine process and fresh synthetic workspaces.

## Finding and correction

A catalogue standby with no qualified threshold allocation edge returned `feasible` with a 15,000-minor-unit cost and no recovered periods. A focused Python regression failed on the old behavior. The engine now requires a usable allocation edge validated by the graph, including qualification and unit checks. The corrected case returns `invalid_standby`, a null price and no evaluation. Recovery disclosures separately show gross recovery, newly displaced shortage and net recovery. Unknown incremental cost has an explicit unavailable state. No scope outside existing Build acceptance was added.

## Verification

| Command or action | Observed outcome |
| --- | --- |
| `php vendor/bin/pint --test` · `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress` · `php vendor/bin/phpunit` | Passed. 53 PHP tests and 628 assertions against the isolated PostgreSQL test database. |
| `python -m pytest -q -k standby_without_qualified_capacity_edge` | Failed before the fix, reproducing feasible payment for an ineligible standby. |
| `python -m pytest -q` in `simulation-engine` | Passed 24 tests after correction. |
| `npm run build` · `npm run types:check` · `npm run check` | Passed on the corrected source. The production build retained the existing React compiler directive warning. |
| Standalone `docker-compose.exe` with ignored validation values and `config --quiet` | Passed. Docker runtime startup remains unverified. |
| `node tests/browser/impact-studio.cjs` | Passed on the corrected build. Used installed Edge, native loopback app and engine, and the separate web process configured with an unavailable engine to verify error messaging. |
| Supplemental Edge workflow | Passed. Reopened the saved outage, rechecked the persisted ledger, matched input and evaluation hashes on a second live standby evaluation, and verified the unchanged graph, snapshot hash and saved shortage. The extended workflow used a 75-second harness limit. |
| `python -m pip check` using the local engine environment | Reported no broken requirements. |

A first browser pass timed out before the shortage was rendered. A subsequent combined run with an extra repeat candidate stalled at the final duplicate-scenario submit. The tracked per-user limit permits ten submissions per minute, so the optional failure scenario and supplementary repeat were verified in separate fresh sessions. The corrected passes and screenshots are the published audit evidence. Browser samples are individual observations, with formal p95, accessibility conformance and release-load checks left to later milestones.

[Build readiness and roadmap decision](../../docs/04-build/BUILD_READINESS_REVIEW.md) · [Nexus Recovery acceptance](../../docs/04-build/MILESTONE_4_5_REVIEW.md) · [Combined browser receipt](../test-results/018-build-readiness-browser.json)
