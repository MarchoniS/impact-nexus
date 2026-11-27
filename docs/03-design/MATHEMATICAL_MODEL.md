# Mathematical model

For one snapshot and outcome, use integer teaching periods per planning week in the school pool. Other units are separate pools, never silently converted or summed. Currency is one currency code per snapshot, with integer minor units. Persist integer numerators and denominators where a percentage is needed. UI rounds ratios to two decimal places, half up, and shows N/A at zero denominator.

| Measure | Definition |
| --- | --- |
| Effective available capacity | A(p) = C(p) after event adjustment if intrinsic state and hard gates allow supply, otherwise 0. C(p) is the validated non-negative configured capacity for the horizon. |
| Required capacity | D(d) is validated required demand for the consumer. Demand stays in the denominator when the consumer is blocked. |
| Reserved and variable allocations | x(p,d) = r(p,d) + y(p,d). Reserved assignments r are explicit candidate lower bounds. y uses remaining transferable capacity. Disallowed or unqualified pairs have x = 0. |
| Shared resource constraint | For each p, sum over d of x(p,d) ≤ A(p). For each d, sum over p of x(p,d) ≤ D(d). Pair limits bound x. A blocked consumer accepts 0. A negative residual or invalid reservation makes the candidate infeasible. |
| Objective | Maximise sum of x across all eligible consumers in the same independent pool with integral flow. Use the canonical traversal tie-break in the algorithm. No fairness or slot optimality is inferred. |
| Covered and uncovered | Served(d) = sum of x(p,d). Shortage(d) = D(d) − Served(d). Equivalent numbers for a pool sum each consumer exactly once. |
| Coverage | Per consumer and pool, covered / demand. Do not count Boolean downstream statuses as additional periods. |
| Resource utilisation | Total allocated from p divided by A(p). Report N/A when A(p) = 0. |
| Satisfied dependency | ALL returns conjunction, ANY returns disjunction, THRESHOLD tests Served ≥ D once hard gates pass. |
| Affected count | Distinct entities with a material baseline-to-outcome state or served-period change, union explicit direct changes. One entity appears once, with direct taking precedence. Report improvements and deteriorations separately from event count if displayed. |
| Financial impact | Estimate actual losses only if a configured source and definition exist. MVP has no loss model. Baseline/shortage incremental recovery cost = 0, meaning no recovery action purchased. |
| Recovery cost | Sum of fixed activation costs plus rate × purchased quantity per selected action, using declared currency and checked integer arithmetic. Costs represent a planning week. Do not charge twice for an action or charge for baseline capacity. |
| Remaining risk | MVP shows residual shortfall by unit and unresolved blocked services. No probability, expected loss or single combined risk score is inferred. |

For fixed reservations, subtract their totals from source, sink and pair capacities and solve the residual flow. A candidate can be valid and feasible yet leave gaps. Eligibility and budget feasibility are distinct from meeting a requested recovery target. See the [hand-worked ledger](DEMO_DATA_DESIGN.md).
