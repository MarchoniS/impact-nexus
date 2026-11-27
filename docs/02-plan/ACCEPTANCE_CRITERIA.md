# Acceptance criteria

| Criterion | Acceptance condition |
| --- | --- |
| AC-FR-AUTH-001 | A new account can sign in and access its workspace. Signing out revokes access to protected routes. |
| AC-FR-ORG-001 | A creator becomes an owner, can switch between owned organisations and can change their models. Guest and unrelated accounts are denied access and changes. |
| AC-FR-GRAPH-001 | Two different entity types and a dependency can be created and edited. A dangling or cross-organisation edge is rejected. Removal with dependencies has an explicit, consistent outcome. |
| AC-FR-GRAPH-002 | In the school demo a user can pan, zoom, select a teacher, classroom or service, and inspect relationship direction and type. |
| AC-FR-DATA-001 | The documented seed creates a fictional school with teachers, classrooms, classes and services, shared capacity, qualifications, alternatives and an indirect impact path. Public records contain fictional data. |
| AC-FR-SIM-001 | An authorised user can select supported in-tenant targets and preview the change. Invalid, unsupported or foreign targets cannot produce a run. |
| AC-FR-SIM-002 | After editing the live graph, the old snapshot and historical result remain identical. A scenario or recovery changes only simulated state. |
| AC-FR-SIM-003 | An identical run and a run with equivalent reordered inputs return equal canonical outcomes, excluding execution metadata. |
| AC-FR-SIM-004 | A seeded chain reports known first-hop and downstream impacts. A redundant provider can preserve service. A cyclic input terminates with the documented deterministic outcome or explicit unsupported-cycle result. |
| AC-FR-SIM-005 | Qualified allocations stay within each provider's total available capacity. Ineligible providers supply zero demand. Covered plus uncovered demand reconciles per unit and incompatible aggregation is rejected. |
| AC-FR-SIM-006 | Each golden result identifies its triggering event, dependency path or binding constraint and affected service. Equivalent paths do not duplicate counted impact. |
| AC-FR-SIM-007 | A completed run can be reopened with its snapshot, inputs, versions, results and evaluated recoveries. Retries and failed runs preserve consistency and cannot appear as completed results. |
| AC-FR-REC-001 | The demo evaluates qualified reallocation and substitute capacity, returning coverage, uncovered demand, incremental cost and feasibility. An infeasible candidate displays its blocking constraint. |
| AC-FR-COMP-001 | The display reports coverage and cost side by side with units, horizon and comparison reference. Mixed bases produce a clear validation error. |
| AC-FR-OPT-001 | One attainable target returns a model-verified candidate and cost. An exhausted search reports infeasible only when established, otherwise reports its limit. |
| AC-FR-AI-001 | A valid proposal is editable and requires confirmation. Invalid or unauthorised targets are rejected. Unsupported result claims are withheld. Disabled AI leaves the core flow usable. |
| AC-FR-CON-001 | Valid fixture rows import as previewed. Oversized or invalid input is rejected with row or field diagnostics and leaves the live graph unchanged. |
| AC-FR-RISK-001 | A known single-provider dependency is flagged with its supporting graph evidence. A redundant fixture is classified according to a documented rule. |
| AC-FR-ANIM-001 | Replay follows recorded causal ordering and can be stopped. Reduced-motion users can access the same effects without animation. |
| AC-FR-COMP-002 | At least two compatible saved options show cost and coverage differences with provenance. Options with incompatible snapshots, rules, horizons or units are flagged and excluded from numerical differences. Unauthorised options cannot be loaded. |
| AC-FR-EXT-001 | The PDF matches the authorised result, units, versions and synthetic or modelled status. |
| AC-FR-EXT-002 | A new authorised workspace loads the additional fixture with its own typed entities and inspectable links. |
| AC-FR-EXT-003 | A known fixture yields the documented metric and its calculation inputs. |
| AC-FR-EXT-004 | A valid draft produces a versioned preview and an invalid draft cannot replace existing rules. |
| AC-FR-EXT-005 | A synthetic scheduled update produces an audit record. A failed update preserves the last valid graph. |
| AC-NFR-SEC-001 | With two tenants, cross-tenant reads and writes via identifiers are denied with no data disclosure or state change. |
| AC-NFR-SEC-002 | Feature tests verify CSRF enforcement, secure production cookie settings, safe query binding, encoded rendered text and throttling. Errors redact credentials and internal details. |
| AC-NFR-SEC-003 | Unauthenticated, oversized or incompatible requests are denied. Contract tests reject malformed responses, invalid versions and timeout outcomes without persisting false success. The engine has no application database credentials. |
| AC-NFR-SEC-004 | A run and recovery record actor, organisation, correlation reference and outcome. Audit access is tenant-scoped and captured records contain no secrets. |
| AC-NFR-A11Y-001 | With a keyboard, a user can navigate the flow, including a structured equivalent for graph information, visible focus, labelled controls, announced errors and non-colour status cues. Scan supported pages and manually verify focus and contrast against the Design baseline. |
| AC-NFR-PERF-001 | Measure standard-fixture simulation turnaround and graph readiness against the approved budgets, provisionally warm p95 of 2 seconds each. Report environment, fixture sizes, sample counts and outcomes. Confirm bounded requests fail cleanly. |
| AC-NFR-QUAL-001 | Documented commands run PHP and Python tests, contract and browser cases, and applicable lint, types and build checks. Failures are recorded and critical failures block release acceptance. |
| AC-NFR-REL-001 | A clean checkout starts using documented Docker instructions and locked dependencies, seeds the demo, reports healthy services and completes the smoke workflow without AI settings. |
| AC-NFR-REL-002 | The workflow defines tests and build checks and reports failures. A release is checked for runnable instructions and evidence links, and remote execution is reported only when observed. |

## Stage 2 review gate

Review and approve the Must scope, story and test coverage, milestone estimates, risks, assumptions and demo workflow before Design. Requirements in this document describe future product verification. For release, all Must criteria need actual evidence, a matched test run and human review. Should and Could items require the same evidence if shipped. Any proposed scope or acceptance change goes back to the developer.
