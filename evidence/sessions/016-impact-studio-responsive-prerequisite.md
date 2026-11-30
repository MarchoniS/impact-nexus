# Session 016 · Impact Studio responsive prerequisite

- **Date** · 30 November 2026
- **Application** · Codex desktop on Windows
- **Baseline** · `cb167aab5bf3e95c4b80be42b17e654436d06985`
- **Objective** · Resolve the Impact Studio acceptance blocker and establish the requested Milestone 4.5 scope against the approved design.

## Developer decisions

The developer directed resolution of blockers before implementing decision comparison and explainable impact intelligence. In response to the scope question, the developer selected “Expand 4.5 to include both recovery and saved decision comparison”. The [original roadmap](../../docs/02-plan/ROADMAP.md) retains its recovery deliverable and precedent. The [Milestone 4.4 approval checkpoint](../../docs/04-build/MILESTONE_4_4_REVIEW.md) remains open for the corrected result.

## Architecture and implementation

- The approved prerequisites use private FastAPI for calculations, tenant-scoped Laravel persistence, and immutable snapshots and results. The audit found an Impact Studio width issue at the responsive boundary between the flex layout and grid, with no change required to these boundaries.
- An explicit single grid track alone reproduced the existing clipping because the centred workspace itself could still size to its content. The final change gives the workspace the available width within its existing maximum and permits the stacked grid track to shrink. The browser regression checks the panel bounds and whether the final table columns can be reached at 320, 390 and 768 CSS px.
- The combined 4.5 design can reuse the existing simulation evidence and the approved recovery action contract. A common comparison requires the same snapshot, rules, engine version, horizon and units. Recovery compares two action evaluations against the original shortage. Saved-decision comparison compares separately saved runs on a compatible basis. Reset, duplicate and remove operate on drafts or comparison selections while retaining saved provenance. A decision assessment can show measured trade-offs under explicit user priorities without a weighted score or a claim of optimality. These are planning notes for the approved scope.

## Model and effort

The runtime identifies the GPT‑6 family. The displayed variant and reasoning effort are pending developer confirmation. GPT‑6.2 Sol at Medium was recommended for the responsive regression and GPT‑6.2 Astra at High for the combined milestone.

Changed application and test files are the [Studio workspace](../../resources/js/pages/organizations/simulations.tsx) and [browser regression](../../tests/browser/impact-studio.cjs). Codex used source inspection, local edits, terminal tests, Playwright on installed Edge and structured developer input.

## Verification

| Command | Result |
| --- | --- |
| `php vendor/bin/phpunit` | 52 passed with 572 assertions against local PostgreSQL. |
| `python -m pytest -q` in `simulation-engine` | 18 passed with normal local permissions. The first sandboxed run crashed in the Windows asyncio teardown. |
| `npm run check` and `npm run types:check` | Passed. |
| `npm run build` | Passed with the existing React compiler directive warning. |
| `node tests/browser/impact-studio.cjs` | Passed in installed Edge against local Laravel and FastAPI, using the existing separate failure-service configuration. |
| Teacher comparison viewport probe | At 320, 390 and 768 CSS px the fixed Change column ended inside its viewport. The 390 px comparison visibly showed the three uncovered periods. |

[Browser and geometry measurements](../test-results/016-impact-studio-responsive-fix.json) · [390 px verified result](../screenshots/016-studio-teacher-mobile-fixed.png)
