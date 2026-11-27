# Milestone 4.3 review

**Checkpoint** · Implemented and verified on the native development stack. Developer approval is required before Milestone 4.4 — Impact Studio.

The 4.3 brief authorised starting after prerequisite verification. Authenticated FastAPI readiness returned engine 0.1.0 and schema 1.0. The prior Laravel suite passed 42 tests and 282 assertions. The 4.2 graph evidence records the synthetic seed, tenant isolation and keyboard-accessible list. The 4.2.1 appearance evidence records the dark graph and the live System switch. The 4.3 browser run revisited the graph and checked System appearance on the result page. [Foundation](../../evidence/sessions/008-milestone-4-1-foundation.md) · [Graph](../../evidence/sessions/011-milestone-4-2-nexus-graph.md) · [Dark-mode fix](../../evidence/sessions/012-nexus-graph-dark-mode.md)

| Check | Observed result |
| --- | --- |
| Independent teacher-shortage fixture | Baseline allocated 30 of 30 periods. After Teacher A became unavailable, allocation was 25 of 30, shortage was 5, and coverage was 83.3333%. Teacher B used exactly 15 periods. |
| Operational rules and invalid input | A redundant service stayed online. A required dependency failure propagated. Existing shortages, qualification rejection, incompatible units, active cycles, allocation feedback, deadline and deterministic replay were exercised. A residual-flow fixture moved an earlier allocation to meet both demands. |
| Python and API | 18 tests passed. Auth, request and media bounds, graph and simulation endpoints, and the structured error contract were exercised through the test client. |
| Laravel with isolated PostgreSQL | 48 tests and 402 assertions passed. Engine responses were mocked for result persistence, malformed responses, connection failures and interrupted-run retry. Cross-tenant requests were rejected. PostgreSQL rejected frozen snapshot, completed result and terminal run mutations. A graph edit left the existing snapshot intact, while a fresh request captured the new revision. |
| Live integration | Edge submitted the 41-entity, 41-relationship demo through Laravel and private FastAPI. Laravel persisted a completed result in PostgreSQL and reopened it from history. Alder remained available to select on the live graph. |
| Live demo result | Baseline 32/32. Outcome 29/32, with 2 periods uncovered in Mathematics and 1 in Science. Coverage fell from 100.00% to 90.63%, a decrease of 9.38 percentage points. |
| Quality and UI | Pint, PHPStan, frontend lint and formatting, TypeScript and production build passed. Edge verified live light/dark System switching, result reload and a 390 px viewport without document overflow. The build reported the React compiler runtime directive warning. |
| Performance sample | In-process Python benchmark with 9 entities, 9 edges and one event. After one warm-up, 30 runs gave a median of 1.659 ms and nearest-rank p95 of 3.004 ms. One native browser submit-to-result measurement for the full graph was 1,444 ms. |

The engine implements education rules 1.0 with `ALL`, `ANY` and `THRESHOLD`, a single unit and the approved `set_unavailable` event. Edmonds–Karp maximises allocated weekly periods under eligibility, shared-capacity, pair and demand constraints. It allocates weekly quantities without timetable slots. Explicit cycle and allocation-feedback errors preserve the approved policy. The private API and PostgreSQL guards were reviewed in the local deployment topology.

Compose configuration validation passed. Container startup still requires a Docker engine. Full release performance sampling, an accessibility audit, full Impact Studio, recovery, reverse simulation and optional AI remain open. The one browser timing and small in-process sample do not establish the release latency target. The recommended settings were GPT‑6.2 Astra at High for engine correctness and GPT‑6.2 Sol at Medium for routine integration. Actual settings are pending developer confirmation.

[Startup and implementation](NEXUS_ENGINE_IMPLEMENTATION.md) · [Session 013](../../evidence/sessions/013-milestone-4-3-nexus-engine.md) · [Dark screenshot](../../evidence/screenshots/013-nexus-engine-dark.png) · [Light screenshot](../../evidence/screenshots/013-nexus-engine-light.png)
