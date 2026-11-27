# ImpactNexus repository instructions

ImpactNexus proposes an explainable way for organisations to model dependencies, simulate operational changes and evaluate recovery options. It is a solo entry for the GeeksforGeeks Build with Codex One-Month Build Challenge. The planned submission consists of a public GitHub repository, meaningful Git history, this file, a Codex Evidence Pack and a live application or runnable release.

## Current scope and decisions

- **Authorised now** Stage 3 — Design, following [approval of the planning baseline](docs/02-plan/STAGE_REVIEW.md). Read [development status](DEVELOPMENT_STATUS.md) before starting work. Obtain explicit approval before implementation. Each later stage also has a human checkpoint. During Review, report findings before making fixes and wait for approval to implement them.
- **Discovery basis** Education and teacher shortage anchor the proposed synthetic demonstration. The operational problem is a hypothesis grounded in the developer’s software experience. A verified incident and measured baseline are open. The lifecycle mapping is Understand → Plan → Design → Build → Test → Review → Deploy → Automate until official workshop materials are reviewed.
- **Preferred stack, pending Design validation** The developer selected Laravel, Inertia.js, React, TypeScript, Python FastAPI, PostgreSQL, NetworkX, Google OR-Tools, React Flow, Tailwind CSS, shadcn/ui, Docker, GitHub Actions and optional OpenAI API integration. The proposed boundary has Laravel authorise requests, send validated immutable snapshots and persist structured results. The private Python service has no write access to application data. Validate compatibility and necessity in Design, pin dependencies and maintain lockfiles.
- **Provisional P0:** Authentication, organisation setup, generic entities and relationships, an interactive graph, synthetic education data, immutable snapshots, manual scenarios, deterministic cascade and capacity calculations, causal explanations, at least two evaluated recovery alternatives, baseline/outcome/recovery comparison, simulation history, correctness tests and a runnable Docker release.
- **Provisional P1** Natural-language scenarios and assisted explanations, reverse simulation, Decision Tournament for separately saved options, CSV/JSON import, risk intelligence and propagation animation. P2 covers reporting, scheduled data sync, visual rules, more templates, XLSX import and advanced administration or analytics. Mobile and enterprise integrations are future scope. Protect the complete P0 workflow first. Review the [Plan checkpoint](docs/02-plan/STAGE_REVIEW.md) for the proposed MoSCoW scope.

## Engineering requirements

- Follow Laravel conventions and PSR-12, use typed PHP where appropriate, keep TypeScript strict and use Python type annotations. Prefer focused functions, clear service boundaries and shared business logic.
- Run simulations on immutable snapshots. Validate all inputs, version rules and engine behavior, and ensure reproducible outcomes with deterministic ordering. Document formulas, units and assumptions. Respect provider redundancy, shared capacity, qualification constraints and cycles. Avoid incompatible unit aggregation and resource double-counting. Verify calculations against independent expected results.
- AI is optional. The application’s essential workflow must run without an external AI API key. Use assistance for validated scenario proposals or explanations of calculated results. Numerical simulation runs independently of AI. Run proposed recovery actions in the model only.
- Scope access and identifiers to verified organisation membership. Treat uploads, imports, external requests and AI output as untrusted. Use safe queries, authenticated internal endpoints and bounded requests. Protect against XSS, CSRF, SSRF, resource exhaustion and credential exposure. Use synthetic public demo data.

## Workflow and definition of done

1. Read this file and `DEVELOPMENT_STATUS.md`. Inspect relevant files and Git status, identify the stage and confirm the scope and acceptance criteria. Plan complex changes before editing. Recommend a model and effort suited to the task and confirm unobservable settings with the developer.
2. Make focused changes, preserve unrelated work and document significant decisions. Run applicable checks and tests during implementation. For a defect, reproduce it, establish expected behavior, add a regression test and verify the fix. Record observed outcomes.
3. Check acceptance criteria, security considerations, documentation and required human review. Report files changed, commands and results, known issues and remaining work. Update development status and add a real session entry under `evidence/`.
4. Review scope and diff, check for credentials and run relevant tests before committing. Make focused, meaningful commits for completed work. Record actual commit SHAs after they exist. Obtain approval before rewriting public history, pushing, publishing, deploying externally, connecting to real production systems or running destructive commands.

Record actual capabilities, model and effort when verified, human decisions and corrections, and verification outcomes. Mark unknowns explicitly and remove private information and secrets before publishing. Maintain stage deliverables and pause at the approval checkpoints.
