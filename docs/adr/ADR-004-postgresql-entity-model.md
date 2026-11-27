# ADR-004 — PostgreSQL and generic entity model

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Graph data coexist with identity, tenant constraints, run history and typed metadata. |
| Decision | Use scoped relational entities and associations with JSONB for bounded flexible attributes and frozen payloads. |
| Alternatives considered | Dedicated graph database; separate industry tables; untyped JSON-only persistence. |
| Advantages | Composite foreign keys preserve ownership; one data store and transaction boundary. |
| Disadvantages | Analytical graph queries need explicit projections. Constraint checks across JSON use application schemas. |
| Consequences | Load bounded graph into memory for engine evaluation. Review separate graph storage only if measured issues warrant it. |
| Related requirements | FR-GRAPH-001, FR-SIM-002, NFR-SEC-001 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
