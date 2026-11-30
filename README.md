# ImpactNexus

**See the impact. Shape the outcome.**

ImpactNexus is a proposed decision intelligence platform for institutional operations. It would let administrators map how people, infrastructure and activities depend on each other, then simulate a change before acting on it. A school administrator could model a teacher shortage, see which classes would lose weekly coverage, and compare the coverage and cost of two recovery options.

The initial hypothesis is that tracing indirect impacts across operational records takes too much manual work. Education is the first demonstration domain, drawing on the developer’s experience with Laravel school management and institutional asset systems. The workflow and costs of a real incident have yet to be verified.

The proposed MVP combines a generic organisational graph, manual scenarios, deterministic simulation against immutable snapshots, explainable results and recovery comparisons using synthetic data. The developer’s preferred stack includes Laravel, Inertia.js, React, TypeScript, Python FastAPI, PostgreSQL, NetworkX, Google OR-Tools, React Flow, Tailwind CSS, shadcn/ui, Docker and GitHub Actions, with optional OpenAI API integration. The foundation uses Laravel, Inertia, React, TypeScript, PostgreSQL and a private FastAPI service. The core workflow must run without an external AI API key.

ImpactNexus is in **Stage 4 — Build** of the GeeksforGeeks Build with Codex One-Month Build Challenge. The developer approved discovery, planning and the verified system design. Nexus Graph supports owner-scoped graph editing and a synthetic school. Nexus Engine calculates deterministic impacts and saves each result with its frozen graph. The developer accepted the Impact Studio workspace in Milestone 4.4. Milestone 4.5 adds two evaluated recovery options, comparison of independently saved decisions, and assessments based on user-selected priorities. The next checkpoint is developer review of the Build evidence.

- [Start ImpactNexus and run checks](docs/04-build/APPLICATION_FOUNDATION.md)
- [Open and verify Nexus Graph](docs/04-build/NEXUS_GRAPH_IMPLEMENTATION.md)
- [Run a scenario in Impact Studio](docs/04-build/IMPACT_STUDIO_IMPLEMENTATION.md)
- [Milestone 4.4 review and results](docs/04-build/MILESTONE_4_4_REVIEW.md)
- [Milestone 4.5 decision comparison and recovery demonstration](docs/04-build/DECISION_COMPARISON_IMPLEMENTATION.md)
- [Nexus Engine implementation](docs/04-build/NEXUS_ENGINE_IMPLEMENTATION.md)
- [Milestone 4.3 review and results](docs/04-build/MILESTONE_4_3_REVIEW.md)
- [Environment verification](docs/04-build/ENVIRONMENT_VERIFICATION.md)
- [Development status](DEVELOPMENT_STATUS.md)
- [Discovery findings](docs/01-understand/README.md)
- [Stage 1 review checkpoint](docs/01-understand/STAGE_REVIEW.md)
- [Repository instructions](AGENTS.md)
- [Codex Evidence Pack](evidence/README.md)

## Stage 2 planning documents

- Product definition · [SRS](docs/02-plan/SRS.md), [MVP scope](docs/02-plan/MVP_SCOPE.md), [user stories](docs/02-plan/USER_STORIES.md) and [module specifications](docs/02-plan/MODULE_SPECIFICATIONS.md)
- Delivery · [Product backlog](docs/02-plan/PRODUCT_BACKLOG.md), [roadmap](docs/02-plan/ROADMAP.md), [risk register](docs/02-plan/RISK_REGISTER.md) and [Codex usage plan](docs/02-plan/CODEX_USAGE_PLAN.md)
- Verification · [Acceptance criteria](docs/02-plan/ACCEPTANCE_CRITERIA.md), [traceability matrix](docs/02-plan/REQUIREMENTS_TRACEABILITY.md), [test plan](docs/02-plan/TEST_PLAN.md) and [demo workflow](docs/02-plan/DEMO_WORKFLOW.md)
- [Stage 2 review checkpoint](docs/02-plan/STAGE_REVIEW.md)

## Stage 3 design documents

- [Architecture and diagrams](docs/03-design/ARCHITECTURE.md), [schema](docs/03-design/DATABASE_SCHEMA.md) and [ERD](docs/03-design/ERD.md)
- [Simulation algorithm](docs/03-design/SIMULATION_ALGORITHM.md), [synthetic fixture and expected outcomes](docs/03-design/DEMO_DATA_DESIGN.md) and [private API](docs/03-design/API_CONTRACTS.md)
- [Wireframes](docs/03-design/UI_UX_DESIGN.md), [security and threat model](docs/03-design/THREAT_MODEL.md) and [test strategy](docs/03-design/TEST_STRATEGY.md)
- [Implementation blueprint](docs/03-design/IMPLEMENTATION_BLUEPRINT.md) and [Stage 3 review with ADRs](docs/03-design/STAGE_REVIEW.md)
