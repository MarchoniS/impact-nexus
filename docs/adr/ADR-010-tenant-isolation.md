# ADR-010 — Tenant isolation and internal security

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Cross-organisation leaks and orphaned results threaten the demo and future real use. |
| Decision | Apply scoped membership policies and tenant storage keys, immutable DB grants, bounded private authenticated engine requests and defensive tests. |
| Alternatives considered | UUID secrecy alone; engine DB access; RLS as the only guard. |
| Advantages | Enforces scoped writes and checks reads at the application boundary. Narrow engine trust. |
| Disadvantages | Runtime DB role remains trusted for all tenant reads. RLS can add stronger defence at operational cost. |
| Consequences | Use two-tenant negative cases and audit scope. Reassess RLS when deploying real multi-tenant data. |
| Related requirements | NFR-SEC-001, NFR-SEC-002, NFR-SEC-003, NFR-SEC-004 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
