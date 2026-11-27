# User stories

Roles are planning hypotheses from [discovery](../01-understand/USER_DISCOVERY.md). S, M and L denote low, medium and high relative complexity. The snapshot and engine stories share an input contract agreed in Design, so neither full implementation blocks the first vertical slice.

## US-ORG-001

As an organisation owner, I want to create a workspace and control access, so that my model and results stay private.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-AUTH-001, FR-ORG-001, NFR-SEC-001, NFR-SEC-002 |
| Dependencies | M1 Design approval |
| Estimated complexity | M |
| Acceptance | Given a new account, when I register and create a workspace, then I can return after signing in and another tenant cannot read or modify it. Sign-out ends protected access. |
| Verification | T01 and T11 feature and browser checks |

## US-GRAPH-001

As a resource coordinator, I want to edit and inspect a dependency graph, so that I can understand which resources support teaching.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-GRAPH-001, FR-GRAPH-002, FR-DATA-001 |
| Dependencies | US-ORG-001 |
| Estimated complexity | M |
| Acceptance | Given the synthetic school, when I inspect and edit a dependency, then its direction is visible and invalid endpoints or cross-tenant links are denied. |
| Verification | T02 feature and browser checks |

## US-STUDIO-001

As a school administrator, I want to run a teacher-unavailability scenario, so that I can see its consequences while preserving the original model.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-SIM-001, FR-SIM-002 |
| Dependencies | US-GRAPH-001 and minimal US-ENGINE-001 contract |
| Estimated complexity | M |
| Acceptance | Given a valid school graph, when I run a shortage and later edit its live model, then the recorded snapshot and run remain unchanged. |
| Verification | T03 and T04 validation and persistence checks |

## US-ENGINE-001

As a school administrator, I want to calculate consistent shortfalls, so that I can trust that the comparison honours constraints.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-SIM-003, FR-SIM-004, FR-SIM-005, NFR-SEC-003, NFR-PERF-001 |
| Dependencies | US-GRAPH-001 and snapshot contract from US-STUDIO-001 |
| Estimated complexity | L |
| Acceptance | Given a versioned snapshot with redundant, shared and skill-constrained providers, when I replay reordered equivalent inputs, then the outputs agree with the known counts and bounded cycle policy. |
| Verification | T05–T07, T12 and T14 correctness, contract and benchmark checks |

## US-STUDIO-002

As a school administrator, I want to inspect and reopen causal results, so that I can explain the affected services in a later review.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-SIM-006, FR-SIM-007, NFR-SEC-004, NFR-A11Y-001 |
| Dependencies | US-STUDIO-001 and US-ENGINE-001 |
| Estimated complexity | M |
| Acceptance | Given a saved run, when I reopen it by keyboard and inspect affected services, then I can identify the event and supported paths or constraints. |
| Verification | T06, T08 and T13 |

## US-STUDIO-003

As a school administrator, I want to replay the recorded effects, so that I can follow the order in which the model applied them.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-ANIM-001 |
| Dependencies | US-STUDIO-002 |
| Estimated complexity | M |
| Acceptance | Given a completed run with causal steps, when I play the animation, then the steps follow the recorded order and I can stop playback. A reduced-motion setting exposes the same effects without animation. |
| Verification | T20 order and accessibility checks |

## US-REC-001

As a resource coordinator, I want to evaluate a reallocation and a substitute, so that I can see feasibility and coverage before proposing action.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-REC-001 |
| Dependencies | US-ENGINE-001 and US-STUDIO-001 |
| Estimated complexity | L |
| Acceptance | Given a saved shortage, when I assess both actions, then each returns comparable cost and coverage or an explicit infeasibility reason, and live assignments remain unchanged. |
| Verification | T09 independent calculation and integration check |

## US-COMP-001

As a school administrator, I want to compare the baseline, shortage and recoveries side by side, so that I can weigh cost and service coverage.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | FR-COMP-001 |
| Dependencies | US-STUDIO-002 and US-REC-001 |
| Estimated complexity | M |
| Acceptance | Given a shared snapshot and horizon, when I open comparison, then I see the four expected outcomes with common units. |
| Verification | T10 browser and comparison checks |

## US-COMP-002

As a school administrator, I want a Decision Tournament for saved options, so that I can review their coverage and cost trade-offs together.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-COMP-002 |
| Dependencies | US-COMP-001 and US-STUDIO-002 |
| Estimated complexity | M |
| Acceptance | Given at least two compatible saved options, when I compare them, then I see comparable coverage and cost differences and each result's provenance. An incompatible option is identified and excluded from numerical differences. |
| Verification | T21 compatibility and authorisation checks |

## US-RISK-001

As a institutional operations coordinator, I want to inspect vulnerable dependencies, so that I can see which service risks merit review.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-RISK-001 |
| Dependencies | US-GRAPH-001 and US-ENGINE-001 |
| Estimated complexity | M |
| Acceptance | Given a known single-provider dependency and redundant control, when I inspect risk, then classifications and model evidence agree with the documented rule. |
| Verification | T19 paired fixture assertions |

## US-OPT-001

As a school administrator, I want to specify minimum coverage and a budget, so that I can explore bounded ways to meet my target.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-OPT-001 |
| Dependencies | US-REC-001 |
| Estimated complexity | L |
| Acceptance | Given an attainable target and an over-budget target, when I request candidates, then I get a model-validated candidate for the first and a supported infeasible or search-limit status for the second. |
| Verification | T16 bounded optimisation fixture |

## US-CON-001

As a model editor, I want to preview and import records, so that I can populate the graph with less re-entry.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-CON-001 |
| Dependencies | US-GRAPH-001 and US-ORG-001 |
| Estimated complexity | L |
| Acceptance | Given valid CSV and JSON plus a malformed fixture, when I preview and confirm each import, then valid changes match the preview and the malformed fixture changes no data. |
| Verification | T18 parser, transaction and permission checks |

## US-AI-001

As a school administrator, I want to review a proposed scenario in plain language, so that I can draft a valid change faster.

| Field | Detail |
| --- | --- |
| Priority | Should |
| Requirements | FR-AI-001 |
| Dependencies | US-STUDIO-001 and US-STUDIO-002 |
| Estimated complexity | M |
| Acceptance | Given a valid or malicious draft response, when assistance proposes a scenario, then only a valid authorised draft is editable and a user must confirm it before running. |
| Verification | T17 stubbed provider and keyless flow |

## US-RELEASE-001

As a competition reviewer, I want to launch and verify the local demo, so that I can reproduce the competition submission.

| Field | Detail |
| --- | --- |
| Priority | Must |
| Requirements | NFR-QUAL-001, NFR-REL-001, NFR-REL-002 |
| Dependencies | US-COMP-001 and verified critical cases |
| Estimated complexity | M |
| Acceptance | Given a clean supported host without AI credentials, when I follow release instructions, then services become healthy, the fixture loads and the full smoke demo succeeds. CI records failures for a broken build. |
| Verification | T15 clean setup, automated checks and smoke |

## US-EXT-001

As an institutional operations coordinator, I want to extend model setup, analysis and reporting, so that I can reuse the workflow with other inputs and audiences.

| Field | Detail |
| --- | --- |
| Priority | Could |
| Requirements | FR-EXT-001, FR-EXT-002, FR-EXT-003, FR-EXT-004, FR-EXT-005 |
| Dependencies | Relevant Must flow and a separate scope decision |
| Estimated complexity | L |
| Acceptance | Given an approved future feature, when I run its fixture, then the individual acceptance condition in AC-FR-EXT-001 through AC-FR-EXT-005 passes for that feature. |
| Verification | T22 feature-specific fixture checks |
