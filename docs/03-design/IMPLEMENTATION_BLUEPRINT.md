# Implementation blueprint

**Status.** Approved for Build at the Stage 3 checkpoint. Keep the existing documentation, Git history and evidence. Treat the approved Plan as the scope baseline. Read the [architecture](ARCHITECTURE.md) and [ADR index](STAGE_REVIEW.md#decisions-for-approval) before choosing implementation defaults.

## Stack and compatibility

Official source ranges were checked on 27 November 2026. These are documented compatibility candidates. A clean dependency solve, lockfile and runtime smoke belong to the first Build milestone.

| Area | Proposed version or family and validation |
| --- | --- |
| Main app | PHP 8.4 and Laravel 13 (official starter currently declares framework ^13.17, PHP ^8.3 and Inertia Laravel ^3). Laravel 13 supports PHP 8.3–8.5. Use Fortify-backed auth from the compatible starter with unused services/features disabled. [Laravel support](https://laravel.com/framework/docs/13.x/releases) · [Official starter manifest](https://raw.githubusercontent.com/laravel/react-starter-kit/main/composer.json) |
| Browser | Inertia 3, React 19.2 line, TypeScript 5.x, Tailwind 4, shadcn/ui and Lucide from the selected starter. Retain the starter's Vite 8-family pipeline; the reviewed manifest aliases Vite to Vite Plus core. Lock a specific starter revision and verify the actual build scripts and native tooling in Docker. Node 22 on a maintained patch satisfies Vite 8's 22.12+ floor and aligns with starter Node types. [Laravel React starter guide](https://laravel.com/framework/docs/13.x/starter-kits) · [Frontend manifest](https://raw.githubusercontent.com/laravel/react-starter-kit/main/package.json) · [Vite requirements](https://vite.dev/blog/announcing-vite8.html) · [Node release status](https://nodejs.org/en/about/previous-releases) |
| Graph and charts | React Flow (@xyflow/react) 13.0 family. Published 13.0.0 declares Node ≥20 and React/React DOM ≥18, compatible with the proposed Node and React families. Check selectable nodes, styling and desktop performance in M3. Use numeric tables and a simple deterministic layout first. Recharts and ELK.js are optional enhancements when measured need justifies them. [React Flow release](https://reactflow.dev/whats-new/2026-11-16) · [package manifest](https://raw.githubusercontent.com/xyflow/xyflow/@xyflow%2Freact@13.0.0/packages/react/package.json) |
| Engine | Python 3.12, FastAPI 0.165.0 as a verified candidate with Pydantic ≥2.9,<3, Uvicorn and NetworkX 3.7. The FastAPI tag declares Python ≥3.11 and Pydantic ≥2.9. NetworkX 3.7 documents Python 3.12–3.14. Resolve maintained compatible patches at Build, including Starlette and Uvicorn. [FastAPI release](https://github.com/fastapi/fastapi/releases/tag/0.165.0) · [Tagged manifest](https://raw.githubusercontent.com/fastapi/fastapi/0.165.0/pyproject.toml) · [NetworkX release](https://networkx.org/documentation/stable/release/release_3.7.html) · [NetworkX installation](https://networkx.org/documentation/stable/install.html) |
| Persistence and transport | PostgreSQL 18 on a currently supported patch via Laravel's PostgreSQL driver; PostgreSQL 18 remains supported though a newer major exists. Database queue driver if required. Redis, graph database and OR-Tools are deferred. [PostgreSQL support](https://www.postgresql.org/support/versioning/) · [Laravel queue drivers](https://laravel.com/framework/docs/13.x/queues) |
| Quality and delivery | Starter's PHPUnit 12.5 family and Pint, Pytest on Python 3.12, Playwright for browser, and TypeScript checks. Add Vitest only for isolated frontend logic needing it. Docker Compose local, GitHub Actions for checks and Railway-compatible service layout. Pin package and tool versions and image digests, run the build and verify the resulting dependency trees. [Starter development dependencies](https://raw.githubusercontent.com/laravel/react-starter-kit/main/composer.json) · [Playwright](https://playwright.dev/docs/intro) |

Keep Composer, npm and Python lockfiles with executable versions and document any selected wrapper or tooling change. Validate BOM compatibility, dependency support and licenses in Build before expanding functionality. Retain a safe local Docker fallback if platform-specific operational validation fails. Optional OpenAI API integration is a separate adapter with structured drafts and no key requirement for core.

On this Windows workstation, activate the Git-ignored portable PHP from the repository root with `& .\.local\php84\Use-Php84.ps1` before running host-side Composer commands. PHP 8.4.28, Composer's selection of that PHP, the Laravel server extensions and PostgreSQL PDO were verified. Dependency resolution and Docker runtime checks remain part of Build. [Local PHP setup record](../../evidence/sessions/007-local-php-runtime.md)

## Alternatives

| Decision | Select | Alternative and trade-off |
| --- | --- | --- |
| Routing | Inertia and Laravel sessions with React | A separate SPA decouples a future API client but brings separate routing, API shape, auth policy/cookie decisions and deployment cost before there is a second client. |
| Browser UI | React | Flutter Web may help with mobile reuse. Its build/runtime and graph accessibility would need separate validation, and mobile is out of scope. |
| Compute | Private Python engine | PHP-only removes network latency and deployment work. Python offers the graph toolkit, test independence and a future optimisation path preferred by the developer. |
| Graph storage | PostgreSQL | A graph-native database improves some traversals, but the bounded graph can be evaluated in memory and tenant ownership/history need relational constraints. A second store adds consistency and ops work. |
| Queue | Sync first, database queue if justified | Redis improves queue throughput at higher concurrency, but adds service, credentials and release complexity. The baseline prioritises predictable small-workload turnaround. |
| Service layout | Modular Laravel plus one private compute boundary | Multiple feature services add distributed data/access, tracing and lifecycle work. Keep module boundaries in code until independent deployment has a measured benefit. |

## Proposed repository structure

~~~text
impact-nexus/
  app/
    Actions/ Models/ Policies/ Services/ Jobs/ Http/
  bootstrap/ config/ database/ public/ routes/
  resources/
    css/
    js/
      components/ layouts/ pages/ hooks/ features/ types/
  simulation-engine/
    app/
      api/ engine/ algorithms/ optimizers/ schemas/ main.py
    tests/
  tests/
    Feature/ Unit/ Browser/
  demo-data/
  docs/ evidence/ scripts/ .github/workflows/
  AGENTS.md README.md DEVELOPMENT_STATUS.md
  docker-compose.yml
~~~

Place tenant and execution transactions behind Laravel actions/services; keep controllers thin. Under simulation-engine, isolate pure graph/flow and domain types from FastAPI endpoint and security adapters. Keep seed inputs, independent expectations and shared wire examples versioned alongside tests. Keep generated artifacts local unless curated evidence is needed.

## Build order and budget

1. M2 · 5 h. Obtain approval, pin the stack, establish app auth, tenant scoping, database constraints and local Compose.
2. M3 · 11 h. Seed the school, browse/edit graph, capture immutable input, call private engine and show first deterministic shortage. Run the technical compatibility and security smoke early.
3. M4 · 11 h. Complete dependency evaluation, threshold and ledger math, causal display and persisted history/audit.
4. M5 · 9 h. Evaluate the two recovery candidates, verify comparison, replay and isolation in the keyless browser workflow.
5. M6–M7 · 14 h. Verify independently, benchmark, assess accessibility/security and obtain approval before Review fixes.
6. M8–M9 and submission · 8 h. Clean local release, quality automation and evidence pack. No public push or deployment without authorisation.
7. Hold 10 h for contingency.

Build onward is **68 estimated hours**, including contingency, after the six-hour Design allowance in the Plan. This allocation is a conditional forecast, not elapsed time or guaranteed availability. Confirm actual hours, deadline and review turnaround before committing to a calendar. If time is tighter, remove optional dependency/feature work and simplify graph layout before asking for an explicit MVP scope decision. Keep the requirement IDs and planned tests stable. See the [approved roadmap](../02-plan/ROADMAP.md).
