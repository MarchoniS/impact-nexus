# ImpactNexus repository instructions

ImpactNexus proposes an explainable way for organisations to model dependencies, simulate operational changes and evaluate recovery options. It is a solo entry for the GeeksforGeeks Build with Codex One-Month Build Challenge. The planned submission consists of a public GitHub repository, meaningful Git history, this file, a Codex Evidence Pack and a live application or runnable release.

## Current scope and decisions

- **Authorised now:** Stage 1 repository setup and problem discovery. Check [development status](DEVELOPMENT_STATUS.md) before starting work. The developer must explicitly approve Stage 1 before Plan begins. Each later stage also has a human checkpoint. Obtain approval before Design and before implementation. During Review, report findings before making fixes and wait for approval to implement them.
- **Provisional:** The operational impact problem, education as the first domain, teacher shortage as the primary demonstration and the feature priorities below. Validate these against the developer’s experience. The lifecycle mapping is Understand → Plan → Design → Build → Test → Review → Deploy → Automate until official workshop materials are reviewed.
- **Technology approval pending Design:** The preferred architecture uses Laravel for authentication, authorisation, orchestration and persistence, Inertia.js for React and TypeScript with Vite, a private Python FastAPI service for deterministic simulation and optimisation, and PostgreSQL for organisation-scoped data. Laravel sends validated immutable snapshots and persists structured results. The Python service has no write access to application data. Validate current package compatibility, pin dependencies and maintain lockfiles. Add infrastructure only when justified.
- **Provisional P0:** Authentication, organisation setup, generic entities and relationships, an interactive graph, synthetic education data, immutable snapshots, manual scenarios, deterministic cascade and capacity calculations, causal explanations, at least two evaluated recovery alternatives, baseline/outcome/recovery comparison, simulation history, correctness tests and a runnable Docker release.
- **Provisional P1:** Natural-language scenarios and assisted explanations, reverse simulation, decision comparison, CSV/JSON import, risk assessment and propagation animation. P2 covers reporting, scheduled data sync, visual rules, more templates, XLSX import and advanced administration or analytics. Mobile and enterprise integrations are future scope. Protect the complete P0 workflow first.

## Engineering requirements

- Follow Laravel conventions and PSR-12, use typed PHP where appropriate, keep TypeScript strict and use Python type annotations. Prefer focused functions, clear service boundaries and shared business logic.
- Run simulations on immutable snapshots. Validate all inputs, version rules and engine behavior, and ensure reproducible outcomes with deterministic ordering. Document formulas, units and assumptions. Respect provider redundancy, shared capacity, qualification constraints and cycles. Avoid incompatible unit aggregation and resource double-counting. Verify calculations against independent expected results.
- AI is optional. Use it for validated scenario proposals or explanations of calculated results. Numerical simulation runs independently of AI. Run proposed recovery actions in the model only.
- Scope access and identifiers to verified organisation membership. Treat uploads, imports, external requests and AI output as untrusted. Use safe queries, authenticated internal endpoints and bounded requests. Protect against XSS, CSRF, SSRF, resource exhaustion and credential exposure. Use synthetic public demo data.

## Workflow and definition of done

1. Read this file and `DEVELOPMENT_STATUS.md`. Inspect relevant files and Git status, identify the stage and confirm the scope and acceptance criteria. Plan complex changes before editing. Recommend a model and effort suited to the task and confirm unobservable settings with the developer.
2. Make focused changes, preserve unrelated work and document significant decisions. Run applicable checks and tests during implementation. For a defect, reproduce it, establish expected behavior, add a regression test and verify the fix. Record observed outcomes.
3. Check acceptance criteria, security considerations, documentation and required human review. Report files changed, commands and results, known issues and remaining work. Update development status and add a real session entry under `evidence/`.
4. Review scope and diff, check for credentials and run relevant tests before committing. Make focused, meaningful commits for completed work. Record actual commit SHAs after they exist. Obtain approval before rewriting public history, pushing, publishing, deploying externally, connecting to real production systems or running destructive commands.

Record actual capabilities, model and effort when verified, human decisions and corrections, and verification outcomes. Mark unknowns explicitly and remove private information and secrets before publishing. Maintain stage deliverables and pause at the approval checkpoints.
