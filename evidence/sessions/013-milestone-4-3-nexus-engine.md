# Session 013 · Milestone 4.3 Nexus Engine

- **Date** · 27 November 2026
- **Application** · Codex desktop on Windows
- **Stage** · Build, Milestone 4.3
- **Inputs** · [Verbatim milestone brief](013-original-prompt.txt), repository instructions, development status, the approved Design and preceding milestone evidence. Source prompt SHA-256 before Git line-ending normalisation was `c56bb77f8d230fd4e9f5490f9357ec66bec7c3d696ccc9a14b7ffe5b72f32602f`.

## Developer decisions

The brief authorises 4.3 after the prerequisite checks, limits the work to local commits and reserves Milestone 4.4 for approval. In response to the model and effort recommendation, the developer replied “ok do it.” The actual application selection was unavailable in that reply.

| Field | Entry |
| --- | --- |
| Recommended model | GPT‑6.2 Astra for engine and graph correctness. GPT‑6.2 Sol for routine integration. |
| Recommended reasoning effort | High for engine and graph correctness. Medium for routine integration. |
| Actual model used | Pending developer confirmation. |
| Actual reasoning effort | Pending developer confirmation. |
| Selection rationale | Capacity conservation, causal correctness and graph edge cases merit High effort. Established Laravel integration patterns fit Medium. |
| Deviation rationale | Pending developer confirmation of the actual settings. |

## Work performed

Repository inspection identified the native baseline at `275e10d`. Reviewed readiness, tenant checks, graph integrity, semantic colour tokens and the pinned scenario contract. Used local editing, Git diff inspection, PHP and Python test runners, a numerical fixture benchmark, a dedicated PostgreSQL test database, and Playwright driving headless Edge. The solver uses deterministic Edmonds–Karp. An independent residual-flow fixture establishes that a greedy first assignment can be revisited. No benchmark comparing separate solver implementations or worktrees was conducted.

The implementation captures graph and rule versions under the organisation row lock. The engine validates and evaluates isolated inputs, and Laravel rechecks the response before atomically persisting a completed run and result. The verification interface uses semantic colours and the application appearance preference. Reviewed scoped queries, PostgreSQL composite keys and triggers, the engine's private bearer, request bounds, redirect handling and failure paths. Used synthetic test accounts and school data for the browser evidence.

## Commands and observed outcomes

| Command or run | Observation |
| --- | --- |
| Authenticated engine readiness and prerequisite `php vendor/bin/phpunit` | Engine 0.1.0 and schema 1.0. 42 Laravel tests and 282 assertions passed before the new acceptance tests. |
| `php artisan migrate --no-interaction` with the isolated development migrator | Applied the new simulation tables and guards. |
| `python -m pytest -q` in `simulation-engine` | 18 tests passed. The shortage fixture allocated 25/30 periods and used 15 from Teacher B. Engine auth, graph validation and the private simulation contract ran in process. |
| `php vendor/bin/pint --test`, `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress`, `php vendor/bin/phpunit` | Formatting and static checks passed. The Laravel suite passed 48 tests and 402 assertions. The mocked and live test boundaries are in the [review](../../docs/04-build/MILESTONE_4_3_REVIEW.md). |
| `npm run check`, `npm run types:check`, `npm run build` | Passed. Vite reported a warning about the React compiler runtime directive. |
| Local Compose `config --quiet` | Passed. Container startup was not verified. |
| Native Uvicorn and `node .local/browser-smoke/simulation.cjs` | Edge submitted Alder's unavailability, received 29/32 periods, reopened the run after reload and switched the same screen from dark to light. Mobile viewport check passed. This used live services and database, with no HTTP mocks. |
| Python in-process timing, one warm-up and 30 measured executions of the 9-entity fixture | Median 1.659 ms, nearest-rank p95 3.004 ms. One full demo browser run took 1,444 ms from submit to visible result. |

Initial PHP integration tests used an incorrect table name in assertions. Corrected the assertions to use the approved `snapshots` table. Repeated test-database rebuilds then exposed PostgreSQL retaining standalone trigger functions after dropping the tables. The migration now uses `CREATE OR REPLACE FUNCTION`. PHPStan surfaced collection and list typing issues, which were resolved with a plain column lookup and indexed list normalisation. The first browser script captured the graph URL before navigation finished. The final run waits until the seeded graph is visible before recording its URL.

## Artifacts and local commits

- [Implementation](../../docs/04-build/NEXUS_ENGINE_IMPLEMENTATION.md) and [review checkpoint](../../docs/04-build/MILESTONE_4_3_REVIEW.md).
- [Dark browser screenshot](../screenshots/013-nexus-engine-dark.png) and [light browser screenshot](../screenshots/013-nexus-engine-light.png).
- `95e2bbec11929ca67be60cbad99e1ee24c618def` implements the verified simulation slice.
- `fa220cc50f7856eea34396579e33e53ed24f7845` adds version-mismatch, deadline and connection-failure tests.
- This record and its screenshots are versioned in the subsequent milestone evidence commit.

Container startup, formal release-load sampling and the actual selected model and effort remain open. The next developer decision is whether to approve Milestone 4.3 before starting Milestone 4.4.
