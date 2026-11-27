# ADR-008 — Recovery evaluation and bounded reverse search

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Competition scope requires two evaluated strategies with feasible comparisons. |
| Decision | Re-evaluate explicit reallocation and substitute capacity using the original run's inputs. Optional search enumerates a bounded catalogue first. |
| Alternatives considered | Required general-purpose OR-Tools solver; heuristic ranking with no feasibility check. |
| Advantages | Small proof surface, transparent trade-offs and no native solver dependency in the core. |
| Disadvantages | Candidate quality depends on the catalogue and constraints; no universal optimisation. |
| Consequences | Use exact costs and protected constraints. Solver adoption requires measured value, forward replay and proof-aware status. |
| Related requirements | FR-REC-001, FR-COMP-001, FR-OPT-001 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
