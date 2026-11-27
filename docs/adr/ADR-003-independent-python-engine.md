# ADR-003 — Independent Python simulation engine

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Operational calculations need bounded deterministic execution and an optional optimisation path. |
| Decision | Use a private stateless FastAPI service with strict contracts, invoked by Laravel. Keep one repo and separate app and compute containers. |
| Alternatives considered | PHP-only implementation; service per feature. |
| Advantages | Python graph ecosystem and independent testing; Laravel never shares DB credentials with compute. |
| Disadvantages | Service transport and failure recovery add integration and deployment work. |
| Consequences | Prove the versioned round trip in M3. Share test vectors while keeping Laravel authoritative for writes. |
| Related requirements | FR-SIM-003, FR-SIM-004, NFR-SEC-003 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
