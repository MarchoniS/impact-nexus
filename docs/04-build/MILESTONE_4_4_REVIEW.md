# Milestone 4.4 review

**Checkpoint** · Impact Studio is implemented for local developer review. Milestone 4.5 — Nexus Recovery requires developer approval.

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
