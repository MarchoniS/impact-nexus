# Milestone 4.4 review

**Checkpoint** · The responsive comparison defect was corrected and retested. The developer accepted Milestone 4.4 on 30 November 2026 and authorised the combined Milestone 4.5. [Session 017](../../evidence/sessions/017-milestone-4-5-decision-comparison.md)

## Prerequisites

On the clean 4.3 baseline, authenticated FastAPI readiness reported engine 0.1.0 and schema 1.0. The existing Laravel suite passed 48 tests and 402 assertions. The Python baseline passed 18 tests. The prior foundation and theme evidence covered native authentication, tenant-scoped graph editing, immutable snapshots, persistence and dark mode. The existing Nexus Graph smoke test was rerun after sharing its canvas with Studio and passed its rendering, pan, zoom, fit, selection, keyboard list, editing and narrow-layout assertions. [4.3 review](MILESTONE_4_3_REVIEW.md) · [4.2.1 appearance verification](../../evidence/sessions/012-nexus-graph-dark-mode.md)

## Acceptance results

| Area | Observed result |
| --- | --- |
| Scenario and execution | Edge created a snapshot, previewed a template, submitted once and displayed the saved run. Laravel tests rejected duplicate, unsupported, oversized event lists and foreign snapshot inputs. Ordered events and notes reopen against the selected snapshot. |
| Simulated graph and comparison | Edge verified real baseline and outcome states, impact filtering, graph search, direct and indirect labels, focused path navigation and unavailability with and without a functioning backup. |
| Evidence and allocation | The Mathematics inspector showed the engine’s path from Alder, the threshold result and the observed decline in allocation. The Birch ledger showed both Mathematics and Science assignments. A server-only graph explained unavailable capacity metrics while retaining operational results. |
| History and isolation | Edge reopened a completed run without a new submit after renaming Alder on the live graph. The historical label and topology remained frozen. Laravel verified organisation isolation, status and scenario search, and pagination. |
| Failures and resilience | The UI displayed a disabled submit control while a live request was pending. The isolated web instance with an unavailable engine displayed guidance and no outcome metrics. Laravel covered failed response handling, lease retry and replay protection. |
| Frontend and theme | Edge exercised live System switching, both themes, a 390 px viewport, keyboard selection, a visible focus ring and dialog focus restoration. Text, chart, node, edge, input border and focus contrast were sampled in both themes. |

## Numerical demonstrations

| Demonstration | Observed outcome |
| --- | --- |
| Teacher shortage in the bundled school | 32 periods required. Allocation fell from 32 to 29, leaving 3 uncovered. Coverage fell from 100% to 90.63%, a decline of 9.38 percentage points. |
| Independent Python teacher-shortage fixture | 30 periods required, with 25 allocated and 5 uncovered after the outage. Coverage was 83.3333%. Teacher B used 15 periods. |
| Primary server outage | Primary server was unavailable. Backup server remained operational. School portal stayed operational and its ANY dependency stayed satisfied. |
| Both servers unavailable | A saved two-event run showed both servers down. School portal became unavailable. |

## Checks and limits

Laravel passed 52 tests with 572 assertions against isolated PostgreSQL. Python passed 18 tests. Pint, PHPStan, TypeScript, frontend lint, formatting and production build passed. The bundler emitted the existing React compiler runtime directive warning.

In the final native Edge run, the initial graph rendered in 883 ms, filtering took 60 ms and selecting the recorded path took 190 ms. The teacher result appeared in 1,359 ms after releasing the held request and reopened in 928 ms. The 20-event run with 20 direct and two indirect impacts rendered in 947 ms. These are single-browser observations on the synthetic graph. [Browser timings and sampled colour contrast](../../evidence/test-results/014-impact-studio-browser.json)

Graph controls and labels reuse the teal and slate semantic palette. The sampled text pairs exceeded the 4.5:1 minimum and sampled graphical/control pairs exceeded 3:1 in both themes. A full accessibility audit remains open. [WCAG minimum text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

The engine returns causal paths and allocation evidence without globally ordered propagation steps. Studio supports static, interactive path inspection. The approved event is `set_unavailable`. Container startup and release-load testing remain open. Nexus Recovery, reverse simulation and AI remain outside Milestone 4.4.

[Implementation and demo instructions](IMPACT_STUDIO_IMPLEMENTATION.md) · [Session 014](../../evidence/sessions/014-milestone-4-4-impact-studio.md) · [Light result](../../evidence/screenshots/014-studio-outcome-light.png) · [Dark focused causal path](../../evidence/screenshots/014-studio-focused-path.png)

## Final acceptance audit · 30 November 2026

The audit reviewed clean baseline `23e4c6be89ea1d84b64d9ccdaea7a1f19e3b4716` against the 20 acceptance criteria in the [original brief](../../evidence/sessions/014-original-prompt.txt), the [original roadmap](../02-plan/ROADMAP.md), the [current forecast](../REMAINING_ROADMAP.md), and the [implementation blueprint](../03-design/IMPLEMENTATION_BLUEPRINT.md). The original M4 covers impact visualisation, constrained coverage, causal inspection and saved history. M5 covers recovery evaluation.

### Source and scope findings

- The Studio controller authorises organisation access before loading a run or snapshot. The selected run supplies its own snapshot ID. The snapshot projection reads stored content and labels, and history queries join records on both the organisation and related record ID. [Controller](../../app/Http/Controllers/NexusSimulationController.php) · [Snapshot projection](../../app/Services/Simulation/StudioView.php)
- Laravel validates event type, count, shape, distinct targets and snapshot membership before orchestration. The run coordinator persists the frozen input and validates the actual engine response. The builder, graph, comparison, causal inspector and allocation inspector consume the routed source and stored result. [Run coordinator](../../app/Services/Simulation/RunCoordinator.php) · [Studio workspace](../../resources/js/pages/organizations/simulations.tsx)
- FastAPI supplies structured causes without an ordered propagation timeline. The interactive static causal inspector satisfies the explicit fallback in the brief. `set_unavailable` is the supported event. The workspace displays **Submitting** while the synchronous request is in flight and persisted states when available.
- Milestone 4.5 inspection covered application and engine source, routes, migrations, tests, and local branch history. The snapshot recovery catalogue and result alternatives are constrained to empty arrays. No action evaluator, recovery route or recovery comparison UI was found. [Engine schema](../../simulation-engine/app/schemas/simulation.py) · [Result validation](../../app/Services/Simulation/ResultContract.php)

### Independent check of the bundled fixture

The four other classes require 22 periods, and their eligible teachers cover all 22. In STEM, Mathematics and Science require 6 and 4 periods respectively. With Alder absent, Birch and Cedar provide at most 4 and 3 periods. Enumerating the integer assignments reaches this bound with Birch covering 3 Mathematics periods and 1 Science period and Cedar covering 3 Science periods. STEM coverage drops from 10 to 7, so the expected result is **29 of 32 covered and exactly 3 uncovered**. The separate Python regression fixture uses 30 required periods and expects 5 uncovered. [Bundled fixture](../../demo-data/education-1.json) · [Engine tests](../../simulation-engine/tests/test_simulation.py)

### Acceptance criteria

| Brief criterion | Audit result |
| --- | --- |
| 1. Configure a supported scenario | Verified in Edge with a fresh authorised workspace, manual ordered events, synthetic templates and a captured snapshot. |
| 2. Validate scenarios | Verified by Laravel coverage for unsupported, duplicate, oversized and foreign inputs. |
| 3. Execute the real engine | Verified through authenticated engine readiness and real Laravel-to-FastAPI simulations. |
| 4. Display accurate execution states | Verified the in-flight submit lock, completed result and unavailable-engine failure in Edge. Laravel exercised failure, idempotent replay and expired-lease retry. Source inspection confirmed that pending and running labels come from stored state. |
| 5. Show actual impacts in the graph | Verified baseline and outcome views, actual affected nodes, impact filters and recorded path highlighting. |
| 6. Distinguish direct and indirect impacts | Verified Alder as direct, Mathematics as indirect, and the redundant portal as unchanged with the backup available. |
| 7. Show accurate baseline and outcome metrics | Verified rendered values and the persisted weekly periods pool. At phone widths, the comparison fails the brief’s responsive presentation requirement. |
| 8. Inspect causal explanations | Verified the Mathematics causal path, recorded dependency evaluation and redundant ANY evidence. |
| 9. View allocation details | Verified Birch’s Mathematics and Science assignments and the explicit missing-capacity state. |
| 10. Reopen historical runs | Verified tenant-scoped history, search and status selection in Edge, pagination in Laravel, and history reopen without a new submission. |
| 11. Preserve the historical snapshot | Verified identical saved graph and result payloads after renaming Alder in the live graph. PostgreSQL tests rejected snapshot and terminal-run mutation. |
| 12. Demonstrate teacher shortage | Verified 32 required, 32 baseline allocated, 29 outcome allocated and exactly 3 uncovered. Coverage was 90.63%, with a displayed decrease of 9.38 percentage points. |
| 13. Demonstrate redundant server failure | Verified the primary unavailable, backup running, ANY satisfied and portal running. With both servers unavailable, the portal became unavailable. |
| 14. Keep light and dark themes readable | Both themes passed the sampled text and graphical contrast checks. The responsive clipping finding affects layout independently of theme. |
| 15. Preserve design-system rules | The shared controls, teal primary palette, slate surfaces and indigo selection match the approved design. Responsive layout remains open under the brief’s section 18. |
| 16. Enforce tenant isolation | Laravel rejected cross-tenant operations. Scoped source and result loading were reviewed. |
| 17. Execute automated tests | Laravel, Python, analysis, lint and browser commands were executed. Manual visual inspection found clipping that the browser suite’s document-width assertion missed. |
| 18. Compile production assets | Vite built the assets successfully with the existing React compiler directive warning. |
| 19. Update competition evidence | Session 015 records the baseline, commands, browser evidence and Codex settings that were observable. |
| 20. Document limitations | The responsive defect, accessibility coverage, performance limits and release checks are recorded here. |

### Automated checks rerun

| Command | Observed outcome |
| --- | --- |
| `php vendor/bin/phpunit` | 52 passed, 572 assertions, using the dedicated PostgreSQL 18.0 test database. |
| `python -m pytest -q` in `simulation-engine` | 18 passed, including the independent shortage fixture and reordered-equivalent-input test. |
| `php vendor/bin/pint --test` | Passed. |
| `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress` | Passed with zero errors. |
| `npm run types:check` | Passed. |
| `npm run check` | Frontend lint and format checks passed. |
| `npm run build` | Passed. Vite reported the existing `use no memo` directive warning. |

The Edge verification used the tracked browser suite with a 75-second harness timeout after a first attempt exceeded the 20-second navigation limit. The rerun retained the suite’s assertions and added persisted-payload, second-run and viewport checks. The second simulation had a different run ID, the same frozen 41-entity, 41-relationship source, and the same canonical input hash, result hash and material result. This replay was submitted after renaming Alder in the live graph. The previous run also reopened with an identical stored result and the original label.

Sampled text contrast minima were **7.58:1 in light** and **10.73:1 in dark**. Sampled graphical and control minima were **3.74:1 in light** and **3.35:1 in dark**. Edge also verified keyboard selection, visible focus, Escape dismissal and focus restoration. A full accessibility conformance assessment remains open.

The browser receipt records a single timing sample for each action. Initial graph render took 1.44 s, filtering 86 ms, causal highlighting 236 ms, history reopen 0.90 s and the 20-event result 1.49 s. The first teacher submission took 9.56 s on this run. The audit did not establish a warm-run p95. Docker startup and release-load verification remain open.

### Original audit finding · comparison clipped in the stacked layout

Open the saved Teacher shortage result, set the viewport to **390 CSS px** and follow the **Impact** section link. Impact Intelligence extends to x=749 px while the application content ends at x=390 px. The Outcome and Change columns are outside the visible area. The table wrapper reports equal client and scroll widths and remains at `scrollLeft = 0`. The application shell clips the excess, so the browser suite's document-width check passes even while the result is inaccessible.

The same failure reproduced at **320 and 768 CSS px**. At 1024 px the comparison wrapper could scroll to the last column. At 1280 and 1680 px the last column fit. The workspace grid uses a stacked layout below its first explicit column definition, and the shell applies `overflow-x-clip`. This blocks approval of the brief’s responsive results and accessible comparison requirements. [Workspace grid](../../resources/js/pages/organizations/simulations.tsx) · [Application layout](../../resources/js/layouts/app/app-sidebar-layout.tsx) · [390 px screenshot](../../evidence/screenshots/015-studio-teacher-mobile-clipping.png) · [Browser and layout measurements](../../evidence/test-results/015-impact-studio-audit.json)

**Original recommendation** · Hold Milestone 4.4 acceptance until the responsive result is corrected and rechecked. [Session 015](../../evidence/sessions/015-milestone-4-4-acceptance-audit.md)

## Responsive fix and re-verification · 30 November 2026

Impact Studio now fills the available width within its existing maximum, and the stacked grid track can shrink within that width. The browser regression checks whether the Impact Intelligence panel fits inside the application content and whether the final columns can be reached, including when a comparison table scrolls.

Edge verified the previously failing **320, 390 and 768 CSS px** layouts. The teacher comparison’s Change column ended at x=287, x=357 and x=735 respectively. All columns were visible at those widths. At 1024 CSS px the comparison table could scroll to the last column. At 1280 and 1680 CSS px all columns fit. The full browser suite also reproduced the 3 uncovered periods, correct server redundancy, history reopen, causal and allocation evidence, and the unavailable-engine state. [Fixed 390 px comparison](../../evidence/screenshots/016-studio-teacher-mobile-fixed.png) · [Browser and layout receipts](../../evidence/test-results/016-impact-studio-responsive-fix.json)

The Laravel suite passed 52 tests and 572 assertions. Python passed 18 tests. TypeScript, frontend lint and formatting, and the production build passed. The existing React compiler directive warning remains. **Milestone 4.4 is ready for developer approval.** The release-level accessibility and performance checks remain open. [Session 016](../../evidence/sessions/016-impact-studio-responsive-prerequisite.md)
