# ADR-006 — Deterministic shared allocation

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Multiple qualified demands can compete for one capacity node. |
| Decision | Run canonical integral maximum flow per pool with explicit reservations and residual constraints before downstream propagation. |
| Alternatives considered | First-fit greedy; independent per-dependent allocation; CP-SAT for every run. |
| Advantages | Solves simple capacity coverage exactly and enforces conservation, with reproducible ties. |
| Disadvantages | Worst-case runtime and fairness need attention. The model represents aggregate coverage, not schedules. |
| Consequences | Bound graph, request time and trace size. Validate exact fixture and compare eligibility, per-class deficits and totals. |
| Related requirements | FR-SIM-003, FR-SIM-005, NFR-PERF-001 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
