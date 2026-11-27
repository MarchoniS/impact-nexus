# Test strategy

Approved [test plan](../02-plan/TEST_PLAN.md) identifiers remain the source of truth. Tests start with the first foundation slice. Assertions below describe intended tests. No product tests have run.

| Suite and planned case IDs | Design-level assertions |
| --- | --- |
| Laravel feature T01, T02, T03, T11 | Registration and session lifecycle, owner workspace permissions, tenant-scoped browse and mutations, foreign references for group/endpoints/records, invalid units and typed attributes, duplicate or incompatible scenario events and revisions. Exercise PostgreSQL composite keys and policies using two owners and a guest. |
| Laravel snapshot/orchestration T04, T08, T12 | Concurrent edit produces one consistent frozen snapshot. Existing digest and payload survive live edits. Check duplicate key replay vs mismatched input, expired lease fencing, unauthorised/malformed engine responses, version mismatch, timeout, atomic success/result and failure handling. |
| Engine T05, T06, T07 | Validate graph direction and each supported category, ALL and ANY, redundant control, threshold/gates, shared qualification and caps, equal ties and reorder invariance. Independently assert exact ledger rows, demand and classifications. Reject cycles, allocation feedback, invalid units/references and bad amounts. Expose deadline as an error; non-convergence is reserved for future iterative evaluation. |
| Engine recovery T09, T16 | Evaluate both priced strategies and infeasible variants from the ledger. Check unchanged snapshot digest, candidate cost, chosen ledger and target/free/budget logic. Optional search tests covered proof, infeasibility and capped search separately. |
| Frontend and browser T02, T06, T10, T13 | Inspect graph direction, accessible list, edit controls, invalid scenario error, pending and failed states, causal detail, same-basis comparisons and keyboard navigation. Use Playwright for the happy path and accessibility passes. Use small Vitest cases only for meaningful isolated view logic if needed. |
| System T10, T14, T15 | Clean Docker bootstrap, keyless sign-in and 12-step demo, comparing snapshot IDs and original live graph. Required quality gates, private ports, repeatable seed and release reproducibility. |
| Optional T17–T22 | Plan's validated AI draft, import, risk, replay, Decision Tournament and deferred features carry their own tests only if approved for implementation. |

Use [demo ledger](DEMO_DATA_DESIGN.md) as an independent expected-outcome specification before creating service fixtures. Record diagnostic IDs, unit/precision, distinct impacted entities, exact graph path/control results, pool utilisation and affordability. Add deterministic permutations and small provider cases to validate capacity conservation and path deduplication. Snapshot and result canonicalisation use shared golden vectors in PHP and Python. Benchmark and security integration require PostgreSQL rather than an in-memory substitute.

## Benchmark conditions

Reference developer Docker host with documented OS, CPU/RAM, container CPU and memory limits, engine/PHP/browser versions and pinned fixture revision. Run single authorised user on loopback, capture separate cold run, and measure at least 20 warm samples per fixture for both graph readiness and submit-to-visible-result. Use nearest-rank p95 (sample 19 for 20 sorted observations), report median, p95, failures and internal timing. Standard fixture is the full demo, stretch variant is up to five times independent graph regions subject to payload caps. Provisional standard budget is p95 ≤ 2 seconds for each. Stretch results are reported, with no invented performance guarantee. Enforce the deadlines in [contracts](API_CONTRACTS.md) and check over-limit input returns a safe typed error. Revisit sync/queue and supported bounds if measured results miss the SRS target.

Save actual test output and benchmark environment under evidence when Build/Test occurs. Keep decisions justified by observed results. Review findings before fixes as required by the project gate.
