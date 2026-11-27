# ADR-001 — Technology stack

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Retain the official React starter family for a small team and one end-to-end demo. |
| Decision | Recommend Laravel 13, PHP 8.4, Inertia 3, React 19, TypeScript 5, starter Vite 8-family tooling, Tailwind 4, shadcn/ui, Lucide, React Flow 13, Python 3.12, FastAPI and Pydantic 2, NetworkX 3.7, PostgreSQL 18, PHPUnit, Pytest and Playwright. Lock at Build. |
| Alternatives considered | Livewire-only UI; Flutter Web; independently assembled SPA; tooling selected by a floating latest tag. |
| Advantages | Starter-owned auth and route conventions; typed frontend; official runtime ranges overlap. |
| Disadvantages | Starter toolchain can drift and graph/accessibility still need local checks. |
| Consequences | Use the source compatibility matrix. Prefer tables to new chart tooling and a simple stable layout before Recharts or ELK.js. |
| Related requirements | FR-GRAPH-002, NFR-A11Y-001, NFR-QUAL-001 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
