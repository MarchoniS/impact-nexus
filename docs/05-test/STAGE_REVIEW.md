# Stage 5 — Test · Milestone M6

**30 November 2026 · Tested baseline `296b27f`.** The developer accepted the audited Build and authorised M6. This checkpoint records independent numerical verification, regression, browser accessibility, and performance evidence before Stage 6 — Review. [Approved roadmap](../02-plan/ROADMAP.md) · [Build acceptance](../04-build/BUILD_READINESS_REVIEW.md)

## Independent correctness

An independent integer enumeration of the five STEM allocation edges used the capacities and demand in `education-1.json`. The remaining classes have a separate, feasible total of 22 periods. The enumeration checked the optimal overall allocation and whether an optimal witness matched the class-level outcomes in the Design ledger. Without recovery, both shortage pairs `(2, 1)` and `(3, 0)` are optimal on total coverage. The prescribed deterministic tie-break selects `(2, 1)`. The Science reservation selects `(3, 0)` and the substitute closes both gaps. [Numerical receipt](../../evidence/test-results/019-numerical-oracle.json) · [Design ledger](../03-design/DEMO_DATA_DESIGN.md)

| Case | Weekly allocation | Mathematics uncovered | Science uncovered | Incremental recovery cost |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 32 / 32 | 0 | 0 | ₹0 |
| Saved Alder shortage | 29 / 32 | 2 | 1 | ₹0 |
| Reserve one Birch period for Science | 29 / 32 | 3 | 0 | ₹20 |
| Activate Spruce for three periods | 32 / 32 | 0 | 0 | ₹150 |

## Regression and security

| Plan cases | Observed verification |
| --- | --- |
| T01–T03 | PHP reran authentication, owner-scoped organisation and graph operations, invalid events, unsupported types and cross-tenant references. The browser opened the typed graph and submitted the synthetic scenario. |
| T04–T08 | PHP verified rejection of snapshot and terminal result mutation, versioned replay, expired lease handling and failure persistence. Python reran reorder equivalence, qualified shared capacity, explicit cycle rejection, deadlines and redundant dependencies. |
| T09–T10 | Independent enumeration, Python golden tests and Edge verified both costs and class outcomes, the standby eligibility correction, budget rejection and saved recovery comparison. |
| T11–T12 | Existing PostgreSQL tests reran foreign tenant and malformed input rejection, bounded run submission and private service error handling. Python exercised authenticated request requirements, request bounds, response states and rejected price overrides. Production transport and public deployment checks remain planned release work. |
| T15 | PHP passed 53 tests and 628 assertions. Python passed 24 tests. Pint, PHPStan, TypeScript, lint, formatting and the production build passed. Vite retained the existing React compiler directive warning. The clean Docker repeat is assigned to M8 and CI execution to M9. |

In the concurrent snapshot probe, the capture started while a separate PostgreSQL transaction held the graph lock and had changed only the first teacher label. Capture waited for the writer to commit both edits. It completed in 808 ms and captured revision 3 with both committed labels, advancing from revision 2 without a mixed snapshot. [Concurrency receipt](../../evidence/test-results/019-concurrent-snapshot.json)

The local Edge isolation check confirmed that a guest was redirected to sign-in and a newly registered user received 404 at the other tenant’s saved simulation URL. An authenticated POST without a CSRF token returned 419. The session cookie used `HttpOnly` and `SameSite=Lax` on local HTTP. Production cookie and transport verification remains part of the release check. [Tenant-isolation receipt](../../evidence/test-results/019-local-tenant-isolation.json)

## Performance method

Edge measured time from Studio navigation to the complete graph being attached and painted with search available, and from pressing Run to the visible result. The benchmark used the running native Windows stack on loopback, a separate synthetic account per fixture, and one active benchmark account at a time. Each fixture has one initial visit and 20 warm samples. The harness waited 6.25 seconds between submissions to stay within the application limit and excluded that interval from recorded time. The stretch case used five disconnected copies of the original region and disabled Alder in the first region. Every recorded result validated the displayed run against the persisted pool quantities. Reported p95 uses the nearest-rank method.

| Fixture | Warm runs | Graph median / p95 | Result median / p95 | Engine median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Standard · 41 nodes, 41 edges, 17 groups | 20 | 864 / 1,212 ms | 1,430 / 2,014 ms | 2 / 4 ms |
| Stretch · 205 nodes, 205 edges, 85 groups | 20 | 1,084 / 2,033 ms | 1,965 / 5,341 ms | 16 / 46 ms |

All 42 samples completed and matched the expected uncovered demand. On a running stack, the first standard visit measured 980 ms for graph readiness and 7,094 ms for the result. The first stretch visit measured 837 ms and 2,581 ms. The standard result p95 was 14 ms over the provisional 2,000 ms target on this host. Stretch has no approved latency target, and its longest observed result took 7,673 ms. The benchmark measured the engine and browser totals. Transport, persistence and rendering each need separate instrumentation to explain the gap. [Raw samples and browser version](../../evidence/test-results/019-native-benchmark.json)

## Browser and accessibility

The Edge workflow verified guest redirection, registration, sign-out and subsequent sign-in. Keyboard interaction opened Nexus Graph's structured list and selected a portal dependency. The expanded graph closed with Escape and restored focus. The workflow also verified the busy state, persisted shortage and recovery outcomes, the frozen historical graph, and the unavailable-engine state. Mobile tests reached the comparison columns at 390 CSS px. [Browser receipt](../../evidence/test-results/019-browser-accessibility.json) · [Mobile comparison](../../evidence/screenshots/019-decision-mobile.png)

Axe-core 4.10.3 ran WCAG-tagged checks across ten browser surfaces. It reported one confirmed issue on the 390 CSS px comparison surface. The React Flow attribution link had **2.79:1** contrast against the light canvas, below the **4.5:1** minimum for that text size. The measured comparison headings, table header and table body all exceeded 4.5:1 in both themes. Axe flagged graph labelling and overlapped node text for manual review. The audit did not establish full keyboard-only or screen-reader conformance. [Shared graph canvas](../../resources/js/components/nexus-graph-canvas.tsx) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [axe-core](https://github.com/dequelabs/axe-core)

## Review handoff

1. **Confirmed accessibility finding.** Review the attribution contrast at 390 CSS px on the expanded decision evidence graph. Review `aria-label` use on the React Flow map and controls with a screen reader, and check node text flagged as overlapped.
2. **Native performance finding.** The standard result p95 narrowly missed the provisional limit and the larger graph returned slower tail latencies. Confirm the standard target on the reference Docker host and measure server transport, persistence and render timing before selecting a remedy.
3. **Release verification pending.** Docker Compose could parse the configuration. The Windows Docker Engine pipe was unavailable when checking service status. Validate clean build, startup and the keyless workflow on a Docker-capable host in M8. Public delivery and CI remain later checkpoints.

**Decision requested** · Accept M6 evidence and authorise Stage 6 — Review (M7). M7 ranks findings, proposes focused fixes and requires approval before applying them. GPT‑6.2 Astra at High reasoning effort is recommended for work across accessibility, request timing and the release gate. The application source stays at the tested baseline for this Test checkpoint. [Session 019](../../evidence/sessions/019-stage-5-test.md)
