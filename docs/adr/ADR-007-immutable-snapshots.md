# ADR-007 — Immutable snapshot and result provenance

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Live edits and retries must not alter historical runs. |
| Decision | Capture under the tenant graph-revision lock, hash canonical content, bind scenario and engine version, and persist immutably. |
| Alternatives considered | Current-data reruns; copy each entity into separate history tables; event sourcing. |
| Advantages | Atomic reproducibility and straightforward migrations; no fragile live foreign keys from historical graph payload. |
| Disadvantages | Parsers and versions need shared vectors; large snapshots consume storage. |
| Consequences | Deduplicate by tenant/content digest, preserve exact engine build, and restrict retention deletes to maintenance. |
| Related requirements | FR-SIM-002, FR-SIM-003, FR-SIM-007 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
