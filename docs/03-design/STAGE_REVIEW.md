# Stage 3 review checkpoint

**Status.** Approved by the developer on 27 November 2026, subject to verifying completeness of the design package. The Build checkpoint checked architecture, relational schema and ERD, versioned inputs and outputs, deterministic allocation and the fixture, tenant permissions and the private engine contract. The [approved planning baseline](../02-plan/STAGE_REVIEW.md) governs scope. Milestone 4.1 is authorised. [Developer approval](../../evidence/sessions/008-original-prompt.txt)

| Review item | Design disposition |
| --- | --- |
| Architecture and ownership | Laravel/React application with one stateless private Python service, versioned contracts, local Compose. Includes eight architecture diagrams. |
| Data and tenancy | PostgreSQL composite tenant FKs, scoped policies, versioned snapshot and result storage, default restrictions on deletion. ERD and column dictionary supplied. |
| Engine and reproducibility | Canonical integer max-flow allocation enforces eligibility and provider/demand conservation; deterministic order and hashes. Unsupported active cycles and allocation feedback return errors. |
| Recovery and case evidence | Two explicit candidates on one frozen shortage. Hand-worked 10/10 baseline, 7/10 shortage, 7/10 reallocation, 10/10 substitute. Compare per-class gaps and incremental cost because total coverage can stay constant while its distribution changes. |
| UX and security | Desktop-first wireframes for ten surfaces, three-panel Impact Studio, keyboard/structured alternative, preventive threat controls and test mappings. |
| Verification and scope | Design references added to approved requirements. Product tests, package resolution, benchmark and deployment remain Build/Test work. Actual model and reasoning effort pending. |
| Local toolchain | PHP 8.4.28 and Composer have been verified in the ImpactNexus PowerShell session. The [local setup record](../../evidence/sessions/007-local-php-runtime.md) provides the activation command. |
| Fit | Estimate for Build onward is 68 hours under the conditional 80-hour full-month plan. Official deadline and actual remaining availability are still required for a calendar commitment. |

## Decisions for approval

1. Confirm the official stack candidate and private Python boundary, with synchronous execution first and queue only if measurements justify it.
2. Approve aggregate weekly coverage modelling with deterministic shared allocation, rejection of active cycles and capacity feedback, and explicit demonstration of supported graphs.
3. Approve the core schema, snapshot/output versioning, scoped access and a keyless local Compose release.
4. Confirm actual developer hours and workshop deadline when available. Keep optional solver/AI/imports and presentation enhancements behind the core release gate.

[ADR-001 Stack](../adr/ADR-001-technology-stack.md) · [ADR-002 Web boundary](../adr/ADR-002-laravel-inertia.md) · [ADR-003 Engine](../adr/ADR-003-independent-python-engine.md) · [ADR-004 Data](../adr/ADR-004-postgresql-entity-model.md) · [ADR-005 Dependencies](../adr/ADR-005-dependency-graph.md) · [ADR-006 Allocation](../adr/ADR-006-deterministic-allocation.md) · [ADR-007 Snapshots](../adr/ADR-007-immutable-snapshots.md) · [ADR-008 Recovery](../adr/ADR-008-recovery-evaluation.md) · [ADR-009 AI](../adr/ADR-009-optional-ai.md) · [ADR-010 Security](../adr/ADR-010-tenant-isolation.md) · [ADR-011 Deployment](../adr/ADR-011-deployment.md)

Read the [blueprint](IMPLEMENTATION_BLUEPRINT.md), [design links in traceability](../02-plan/REQUIREMENTS_TRACEABILITY.md), [test strategy](TEST_STRATEGY.md) and [session evidence](../../evidence/sessions/006-stage-3-system-design.md).
