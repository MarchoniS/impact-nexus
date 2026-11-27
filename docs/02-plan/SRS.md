# Software requirements specification

**ImpactNexus**

**See the impact. Shape the outcome.**

## Introduction, purpose and objectives

ImpactNexus is a proposed explainable organisational digital twin, consequence simulation, risk assessment and decision optimisation platform. It lets users model hypothetical operational changes and compare consequences before taking real-world decisions. The competition release demonstrates one small but complete school decision from graph inspection to a saved comparison, with reproducible and explainable calculations.

## Problem, users and scope

The developer's experience building school management and institutional asset systems motivates the hypothesis that records alone leave staff reconciling assignments, dependencies and availability when a resource is lost. Teacher shortage is the representative case selected for the synthetic demo. An actual incident, observed turnaround and realised losses remain unverified. Secondary users in institutional asset operations are discovery candidates. See [Stage 1 findings](../01-understand/USER_DISCOVERY.md).

| Persona hypothesis | Goal | Application role |
| --- | --- | --- |
| School administrator | Review coverage loss and cost before approving a decision | Organisation owner |
| Timetable or resource coordinator | Trace affected classes, qualified providers and shared capacity | Organisation owner for the synthetic demo. Delegated model editing is a future option. |
| Operational reviewer | Reopen results and follow supporting evidence | Organisation owner for the synthetic demo. Delegated read-only access is a future option. |

| Access category | Must permissions |
| --- | --- |
| Visitor | Register or sign in. Requests for organisation data and actions are denied. |
| Authenticated user | Create an organisation and become its owner. List and switch to organisations where they hold verified membership. |
| Organisation owner | Inspect and edit the organisation model, run simulations, evaluate recoveries and reopen results within that organisation. |
| Authenticated user outside the organisation | Access is denied for the model, snapshots, runs, recoveries and related audit data. |

The minimum permission model uses one owner per demo organisation, with a second unrelated account for isolation tests. Invitation and delegated roles require a separate scope decision. See [MVP scope](MVP_SCOPE.md).

## Functional and non-functional requirements

Each requirement has a unique ID and one matching measurable criterion in [acceptance criteria](ACCEPTANCE_CRITERIA.md). The [traceability matrix](REQUIREMENTS_TRACEABILITY.md) identifies the story, milestone and test.

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-AUTH-001 | Must | Register, sign in and sign out using the supported local account flow. |
| FR-ORG-001 | Must | Create and open an organisation with verified membership and role permissions. |
| FR-GRAPH-001 | Must | Create, edit and remove generic typed entities and directed relationships in the live model. |
| FR-GRAPH-002 | Must | Inspect entities and directed dependencies in an interactive graph. |
| FR-DATA-001 | Must | Provide an isolated synthetic school fixture with versioned input and expected results. |
| FR-SIM-001 | Must | Create and validate a manual teacher-unavailability scenario. |
| FR-SIM-002 | Must | Capture an immutable and consistent snapshot for each run input. |
| FR-SIM-003 | Must | Compute deterministic results for the same snapshot, events and rule and engine versions. |
| FR-SIM-004 | Must | Resolve direct and indirect dependency impacts with provider redundancy and a bounded, explicit cycle policy. |
| FR-SIM-005 | Must | Calculate service coverage using shared capacity, qualifications and compatible units over one horizon. |
| FR-SIM-006 | Must | Present direct and indirect impacts with explanations derived from engine output. |
| FR-SIM-007 | Must | Save and reopen simulation history within the owning organisation. |
| FR-REC-001 | Must | Evaluate at least two distinct recovery actions against the same shortage, snapshot and rules. |
| FR-COMP-001 | Must | Compare baseline, shortage and both recoveries on a shared basis. |
| FR-OPT-001 | Should | Evaluate a desired coverage target against bounded allowed actions and budget. |
| FR-AI-001 | Should | Propose a scenario from natural language and optionally explain verified results. |
| FR-CON-001 | Should | Preview and validate CSV and JSON before authorised import. |
| FR-RISK-001 | Should | Surface dependency vulnerabilities using reproducible model evidence. |
| FR-ANIM-001 | Should | Replay calculated propagation steps visually. |
| FR-COMP-002 | Should | Compare at least two separately saved decision options in a Decision Tournament on a shared snapshot, rules, horizon and units. |
| FR-EXT-001 | Could | Export a PDF summary of a run. |
| FR-EXT-002 | Could | Provide a second synthetic industry template. |
| FR-EXT-003 | Could | Expose advanced graph analytics for a selected model. |
| FR-EXT-004 | Could | Draft and validate visual rule configurations. |
| FR-EXT-005 | Could | Schedule data synchronisation for an authorised configured source. |
| NFR-SEC-001 | Must | Enforce organisation-level isolation across graph, snapshots, runs, history and recovery. |
| NFR-SEC-002 | Must | Protect session state, request integrity and input handling. |
| NFR-SEC-003 | Must | Protect the private engine boundary and validate both contract sides. |
| NFR-SEC-004 | Must | Record minimal audit events for key operations. |
| NFR-A11Y-001 | Must | Support accessible execution of the main workflow. |
| NFR-PERF-001 | Must | Benchmark simulation and graph interaction under bounded input. |
| NFR-QUAL-001 | Must | Maintain automated checks for correctness, isolation and the demonstration. |
| NFR-REL-001 | Must | Provide a reproducible local release without an AI key. |
| NFR-REL-002 | Must | Automate essential delivery checks and retain truthful evidence. |

## Business rules and data

- Organisation membership governs all reads and writes. Relationship endpoints and scenario targets must belong to the same organisation as the operation.
- A run binds to a consistent snapshot, canonical scenario inputs and rule and engine versions. Record provenance and outcome. Live changes may produce a later snapshot. Stored historical snapshots and results remain reproducible.
- Track demand and capacity by compatible unit and shared horizon. Redundancy may preserve service. Qualification constrains allocations. Shared supply is allocated once. Define exact allocation, tie-breaking, cycle policy and independent expectations in Design.
- For the school demo, compare teaching periods per planning week and incremental recovery costs expressed in one declared currency over that week. Record demand, available capacity and allocated coverage separately. Quantities and costs must be valid for the configured units and bounds. A coverage percentage must have a visible denominator and a defined zero-demand display policy.
- Record logical entities, relationship direction and type, quantities, qualifications, events, snapshots, versions, impacts, causal evidence, costs and recovery feasibility. Retention and deletion policy, physical schema and rule algorithms are Design decisions.
- Review proposed recoveries as modelled choices. No real operational action is executed.

## Constraints, integrations and dependencies

The developer selected Laravel, Inertia.js, React, TypeScript, PostgreSQL, Python FastAPI, NetworkX, Google OR-Tools, React Flow, Tailwind CSS, shadcn/ui, Docker, GitHub Actions and optional OpenAI API as the preferred stack. Design must validate package compatibility, necessity and versions, especially whether OR-Tools is needed for the bounded core comparison. The preferred boundary uses Laravel to validate, authorise and persist, and a private engine to compute from validated versioned inputs. The internal contract must be authenticated and bounded. Any optional AI or data source adds trust boundaries and must degrade safely. The Must workflow needs no external service or API key after local dependencies and images are available.

Assume a small fictional school with manually maintainable inputs and one planning horizon. Availability, exact submission deadline, supported deployment environment and the workshop terminology are pending. The competition build estimates coverage under explicit assumptions. Slot-level timetable feasibility and actual time savings require separate evidence. Optional integrations and cross-industry validation are deferred.

For the standard demo fixture, propose warm p95 of at most 2 seconds each for visible simulation results and graph readiness on the agreed local Docker host. Confirm the reference environment, workload and timeouts in Design. Apply relevant WCAG 2.2 AA checks to the primary workflow, including its keyboard-accessible graph equivalent. The [test plan](TEST_PLAN.md) defines the evaluation methods.

## Glossary

| Term | Meaning |
| --- | --- |
| Digital twin | Versionable model of operational entities and relationships |
| Snapshot | Immutable run input representing the organisation at capture time |
| Scenario | Hypothetical change set applied to a snapshot |
| Direct or indirect impact | Immediate effect of an event or dependent effect transmitted through rules or relationships |
| Coverage | Demand served over the declared horizon and unit |
| Recovery alternative | Modelled action evaluated against the shortage using the same input basis |
| Tenant | An organisation and its protected data boundary |
| Risk intelligence | Model evidence for vulnerabilities without a claim about real-world probability |
