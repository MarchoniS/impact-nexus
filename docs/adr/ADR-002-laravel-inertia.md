# ADR-002 — Laravel and Inertia application boundary

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | The application needs browser forms, tenant-aware workflow and graph interaction. |
| Decision | Use one modular Laravel application with Inertia/React and same-origin session routes. |
| Alternatives considered | Separate React SPA with JSON API, or Flutter Web with separate runtime/UI. |
| Advantages | One browser origin, session and policy model, fewer deployments, graph ecosystem and developer familiarity. |
| Disadvantages | Web routes and page props couple product UI to Laravel. External clients would need a versioned public API later. |
| Consequences | Keep DTOs, policies and domain services free from Inertia details. Use a typed result projection instead of raw engine output. |
| Related requirements | FR-AUTH-001, FR-ORG-001, NFR-SEC-002 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
