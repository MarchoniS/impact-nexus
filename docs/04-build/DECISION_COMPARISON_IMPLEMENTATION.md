# Milestone 4.5 · Decision comparison and explainable impact intelligence

The developer approved the locally verified milestone on 30 November 2026 at implementation commit `adcbf78`. [Decision log](../../evidence/HUMAN_DECISIONS.md)

Milestone 4.5 combines the approved Nexus Recovery deliverable with independently saved decision comparisons. Impact Studio continues to own scenario authoring. The Decision comparison view reads the same immutable run results and shows the baseline once.

## Demonstration

1. Create or open the synthetic school, load the bundled graph and submit the **Teacher shortage** scenario against a freshly captured snapshot.
2. Open **Compare decisions**. Under **Nexus Recovery**, evaluate **Reserve Birch for Science**, then **Activate Spruce** for three periods. Expand the evaluations to inspect changed classes and incremental costs. Try a budget of 14,999 minor units with Spruce to see the infeasible result.
3. Use **Duplicate scenario** from the saved-run list, change its name and supported outage inputs, and run it on the same snapshot. Return to Decision comparison, select both runs and apply the selection. Uncheck a saved run to remove it from the comparison or reset the selection. Each saved record retains its provenance.
4. Expand a scenario under **Impact evidence**. Choose an affected entity and inspect the highlighted path, dependency evaluation and allocation ledger. In a comparison with two or more candidates, choose a priority to see which candidate leads on that measure.

## Calculation and provenance

- Laravel scopes retrieval and execution to the authorised organisation. It requires the same snapshot ID and engine build for side-by-side metrics. The snapshot pins its fingerprint, rule version, horizon, currency, graph and units. Incompatible runs appear with a basis warning and no numerical column. Up to four saved runs can be selected.
- The synthetic catalogue is frozen in education rule version `1.1` for freshly captured synthetic schools. Prior snapshots continue to support rule `1.0` and keep their original results. The private endpoint accepts one to four actions. The workspace evaluates one catalogue action per displayed option. Prices and action endpoints come from the frozen catalogue. They cannot be supplied by the browser.
- A reservation subtracts its fixed quantity from provider capacity, eligible pair capacity and consumer demand before running the same deterministic residual flow. Standby activation applies purchased capacity to a model copy. Operational gates and qualifications remain authoritative. A feasible option may leave demand uncovered. A budget or hard-constraint violation is a completed infeasible evaluation. Transport or engine failure has a separate state.
- Option evaluation repeats the original baseline, shortage and changed allocation on the same snapshot. Laravel validates the computed envelope, reserved ledger and provenance and persists each candidate via a tenant-scoped idempotency key and lease. An existing run’s simulation result stays immutable.

## Assessment and limits

The workspace shows coverage, uncovered periods by unit, unavailable entities, unsatisfied dependencies and impact counts. Recovery also shows incremental cost and changes by affected entity from the shortage. The reviewed demonstration compares 32/32 baseline and 29/32 shortage with 29/32 at INR 20 for reservation and 32/32 at INR 150 for three substitute periods. The cheaper reservation shifts one uncovered period from Science to Mathematics.

Priority assessment shows the minimum of the user-selected measured value and lists ties. Uncovered quantities are compared only on the common unit and nonzero demand. Incremental cost is available for evaluated recoveries. The result depends on the priority selected. It carries no combined risk score, probability or claim of optimality. Cause paths and allocation evidence come from the engine. Outcome severity and uncovered periods determine the display order for affected entities. The model uses weekly planning quantities without individual timetable slots or real-world propagation times.

The workspace lists the latest 50 completed simulations and the latest 10 candidate evaluations for the reference run. The recovery table compares up to four feasible options. Previously saved runs can be opened from Impact Studio history. A historical snapshot without the synthetic catalogue needs a fresh captured scenario to demonstrate recovery.

## Local acceptance evidence

The verified teacher-shortage outcome left three uncovered periods. An independently saved Birch outage on the same snapshot left one uncovered period and 96.88% coverage. Edge showed both scenarios beside their common baseline, while a primary-server run from a later revision was excluded. It also verified the two recovery prices, the resulting shortages, the budget constraint, scenario duplication, causal inspection and a 390 CSS px comparison table with reachable columns. Sampled comparison text contrast was at least 6.95:1 in light and 8.57:1 in dark.

Laravel passed 53 tests and 628 assertions. Python passed 23 engine tests. Pint, PHPStan, TypeScript, frontend lint and formatting, and the production build passed. The build retained the existing React compiler directive warning. Formal stage Test, Docker startup and release-level performance and accessibility verification remain open. [Session 017](../../evidence/sessions/017-milestone-4-5-decision-comparison.md) · [Browser receipt](../../evidence/test-results/017-decision-comparison-browser.json)
