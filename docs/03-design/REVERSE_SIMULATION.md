# Nexus Optimizer · Should

Target one education decision: reach a minimum teaching coverage in period/week at or below a specified additional staffing budget. A query pins the original snapshot and shortage, one non-empty unit pool, a target in basis points and currency minor-unit budget. Allowed choices come from a typed, snapshot-versioned action catalogue with at most four actions per candidate. A future solver cannot redefine the model.

| Design item | Policy |
| --- | --- |
| Search space | Enumerate canonical catalogue subsets and permitted integer quantities with unique stable action IDs. Include the unchanged shortage when testing the target. For the demo offer the two defined candidate actions and their compatible combination. |
| Feasibility | Apply forward checks for eligibility, protected resources, shared capacity and costs. Require 10,000 × served ≥ target_bps × demand with exact integer arithmetic. Exclude infeasible candidates and over-budget choices. |
| Ranking | Among satisfying candidates, lexicographically minimise cost, then remaining uncovered periods, then canonical candidate fingerprint. Quote ranking scope and cost basis. |
| Termination | At most 24 fully evaluated candidates and a 2,500 ms budget. Apply an earlier soft stop for starting new work and respect the hard request deadline. Hard timeout yields an error if a complete response cannot be formed. |
| Proof and statuses | `optimal` only if the finite declared catalogue is fully considered or a correct solver certifies its model and forward replay agrees. `feasible` when at least one valid candidate is found with a limit before proof. `infeasible` only when the entire finite declared search is exhausted with none. `search_limit` when a cap prevents proof and there is no verified candidate. |

SearchResult is {search_id, status, evaluated_count, max_evaluations, termination: exhausted|candidate_limit|deadline, best: RecoveryEvaluation?, alternative_ids, engine_version, input_hash}. Each returned best candidate has a normal forward result. Same finite input yields canonical candidates and ordering. Durations and which candidates complete before a wall-clock cap are execution details: bounded partial search is not claimed to be reproducible or optimal. A limit by count alone is deterministic.

If catalogues exceed enumeration, evaluate OR-Tools CP-SAT using integer choices and explicit bounds. Pin version, single solver worker and seed where reproducibility matters, but retain proof status and model limitations. If forward engine is a different problem, a solver solution is only a proposal and may require more search. The [CP-SAT guide](https://developers.google.com/optimization/cp/cp_solver) defines its status categories. The Should workflow can use the deterministic finite enumerator with no native solver deployment.
