# Codex Evidence Pack

The [final submission review](../docs/submission/STAGE_REVIEW.md) ties the eight stages to the judging criteria, verification receipts, known gaps and publication decisions. The [judge walkthrough](../docs/submission/DEMONSTRATION.md) follows the verified Docker demo.

| Lifecycle stage | Checkpoint | Representative evidence |
| --- | --- | --- |
| Understand | [Discovery review](../docs/01-understand/STAGE_REVIEW.md) | [Developer approval and reconciliation](sessions/005-stage-2-reconciliation.md) |
| Plan | [Planning review](../docs/02-plan/STAGE_REVIEW.md) | [Requirements traceability](../docs/02-plan/REQUIREMENTS_TRACEABILITY.md) |
| Design | [Design review](../docs/03-design/STAGE_REVIEW.md) | [Architecture and ADRs](../docs/03-design/ARCHITECTURE.md) · [Independent fixture ledger](../docs/03-design/DEMO_DATA_DESIGN.md) |
| Build | [Build readiness review](../docs/04-build/BUILD_READINESS_REVIEW.md) | [Final Build audit and recovery correction](sessions/018-build-readiness-audit.md) |
| Test | [M6 review](../docs/05-test/STAGE_REVIEW.md) | [Independent numerical checks](test-results/019-numerical-oracle.json) · [Browser and accessibility checks](test-results/019-browser-accessibility.json) |
| Review | [M7 review](../docs/06-review/STAGE_REVIEW.md) | [Scoped fixes and recheck](sessions/021-stage-6-accessibility-fixes.md) |
| Deploy | [M8 review](../docs/07-deploy/STAGE_REVIEW.md) | [Docker fixture timings](test-results/022-docker-benchmark.json) · [Restore](test-results/022-docker-restore.json) · [Restart and browser](test-results/024-m8-restart-browser.json) |
| Automate | [M9 review](../docs/08-automate/STAGE_REVIEW.md) | [Local Chromium workflow](test-results/025-m9-chromium.json) · [CI configuration](../.github/workflows/verification.yml) |

The [model log](MODEL_USAGE.md), [capability log](CAPABILITY_USAGE.md) and [approval log](HUMAN_DECISIONS.md) apply across stages. The [final preparation session](sessions/026-final-release-preparation.md) records the scoped release checks and the gaps that still need human action.

This pack records work performed during the ImpactNexus competition project. Date entries, describe observed actions and verification, and distinguish proposals from confirmed decisions. Record unknown settings as pending developer confirmation. Link commits and artifacts when they exist. Review prompts, logs and screenshots for credentials and personal information before publication.

- [Session template](sessions/TEMPLATE.md)
- [001 — Project initiation](sessions/001-project-initiation.md)
- [002 — Stage 1 continuation](sessions/002-stage-1-continuation.md)
- [003 — Stage 2 plan](sessions/003-stage-2-plan.md)
- [004 — Stage 1 finalisation](sessions/004-stage-1-finalisation.md)
- [005 — Stage 1 approval and Stage 2 reconciliation](sessions/005-stage-2-reconciliation.md)
- [006 — Stage 2 approval and Stage 3 system design](sessions/006-stage-3-system-design.md)
- [007 — Local PHP runtime setup](sessions/007-local-php-runtime.md)
- [008 — Design approval and application foundation](sessions/008-milestone-4-1-foundation.md)
- [009 — Competition alignment and development audit](sessions/009-competition-alignment-audit.md)
- [Evidence gap analysis](EVIDENCE_GAP_ANALYSIS.md)
- [010 — Nexus Engine prerequisite verification](sessions/010-nexus-engine-preflight.md)
- [011 — Milestone 4.2 Nexus Graph](sessions/011-milestone-4-2-nexus-graph.md)
- [012 — Nexus Graph dark-mode verification](sessions/012-nexus-graph-dark-mode.md)
- [013 — Milestone 4.3 Nexus Engine](sessions/013-milestone-4-3-nexus-engine.md)
- [014 — Milestone 4.4 Impact Studio](sessions/014-milestone-4-4-impact-studio.md)
- [015 — Milestone 4.4 final acceptance audit](sessions/015-milestone-4-4-acceptance-audit.md)
- [016 — Milestone 4.4 responsive prerequisite and 4.5 scope](sessions/016-impact-studio-responsive-prerequisite.md)
- [017 — Milestone 4.5 decision comparison and explainable impact intelligence](sessions/017-milestone-4-5-decision-comparison.md)
- [018 — Nexus Recovery acceptance and Build readiness audit](sessions/018-build-readiness-audit.md)
- [019 — Stage 5 Test evidence](sessions/019-stage-5-test.md)
- [020 — Stage 6 review and fix proposal](sessions/020-stage-6-review.md)
- [021 — Approved graph accessibility fixes](sessions/021-stage-6-accessibility-fixes.md)
- [022 — Local Docker release verification](sessions/022-stage-7-docker-release.md)
- [023 — Verification automation](sessions/023-stage-8-automation.md)
- [024 — Detailed M8 release readiness verification](sessions/024-m8-release-readiness.md)
- [025 — M9 recheck after M8 approval](sessions/025-m9-approval-recheck.md)
- [026 — Final competition release preparation](sessions/026-final-release-preparation.md)
- [027 — Initial publication preflight](sessions/027-publication-preflight.md)
- [Model usage](MODEL_USAGE.md)
- [Capability usage](CAPABILITY_USAGE.md)
- [Human decisions](HUMAN_DECISIONS.md)
- [Rubric mapping](RUBRIC_MAPPING.md)

Store actual supporting artifacts in `screenshots/`, `test-results/` and `review-reports/`. Link each artifact from the session where it was produced.
