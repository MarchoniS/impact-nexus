# ADR-011 — Deployment and initial execution

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | A solo build needs a repeatable release and a small compute surface. |
| Decision | Use local Docker Compose and GitHub Actions quality checks. Start sync for bounded demo and use the database driver if measurements justify queueing. Railway is optional. |
| Alternatives considered | Multiple microservices; Redis from day one; public endpoint; cloud-only release. |
| Advantages | One portable release, private service ports and few moving parts. |
| Disadvantages | Sync holds a request while computing; platform networking and clean host setup must be verified. |
| Consequences | Measure p95 and timeouts in Build. Queue with leases if justified, avoid Redis until measurable contention, and obtain approval before external deployment. |
| Related requirements | NFR-PERF-001, NFR-REL-001, NFR-REL-002 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
