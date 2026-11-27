# ImpactNexus

**See the impact. Shape the outcome.**

ImpactNexus is a proposed decision intelligence platform for institutional operations. It would let administrators map how people, infrastructure and activities depend on each other, then simulate a change before acting on it. A school administrator could model a teacher shortage, see which classes would lose weekly coverage, and compare the coverage and cost of two recovery options.

The initial hypothesis is that tracing indirect impacts across operational records takes too much manual work. Education is the first demonstration domain, drawing on the developer’s experience with Laravel school management and institutional asset systems. The workflow and costs of a real incident have yet to be verified.

The proposed MVP combines a generic organisational graph, manual scenarios, deterministic simulation against immutable snapshots, explainable results and recovery comparisons using synthetic data. The developer’s preferred stack includes Laravel, Inertia.js, React, TypeScript, Python FastAPI, PostgreSQL, NetworkX, Google OR-Tools, React Flow, Tailwind CSS, shadcn/ui, Docker and GitHub Actions, with optional OpenAI API integration. Design will validate that stack. The core workflow must run without an external AI API key.

ImpactNexus is in **Stage 3 — Design** of the GeeksforGeeks Build with Codex One-Month Build Challenge. The developer approved the discovery findings and the verified planning package.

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
