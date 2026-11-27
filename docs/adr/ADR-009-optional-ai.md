# ADR-009 — Optional AI boundaries

| Field | Detail |
| --- | --- |
| Status | Accepted at the Stage 3 checkpoint on 27 November 2026. |
| Context | Natural-language support is a Should feature and inputs are untrusted. |
| Decision | Gate the provider, request a typed draft using minimal allowed facts, validate locally and require confirmation. |
| Alternatives considered | AI as calculation engine; direct tool execution; require a key for demo. |
| Advantages | Keyless workflow and no AI write permission. Errors remain recoverable. |
| Disadvantages | Optional provider cost and unreliable phrasing require explicit handling. |
| Consequences | Provider may be disabled. Keep system, prompt, test and evidence values separate from core metrics. |
| Related requirements | FR-AI-001, NFR-REL-001 |

See the [architecture](../03-design/ARCHITECTURE.md) and [Stage 3 review](../03-design/STAGE_REVIEW.md).
