# ADR-005 — Directed dependency and rule semantics

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | A link may represent a hard dependency, availability alternative or administrative record. |
| Decision | Use provider→dependent, group ALL/ANY Boolean rules, THRESHOLD allocation, and reject active cycles or allocation feedback in MVP. |
| Alternatives considered | Indiscriminate reachability, weighted/soft rules by default, SCC fixed-point iteration. |
| Advantages | Clear causal direction and redundant providers. Predictable outcomes under explicit topology constraints. |
| Disadvantages | Some reciprocal or dynamic graphs require more sophisticated semantics. |
| Consequences | Document unsupported graphs and typed errors. Future cycles require versioning and bounded convergence. |
| Related requirements | FR-SIM-004, FR-SIM-006 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
