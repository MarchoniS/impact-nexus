# Discovery and solution success criteria

The following are proposed verification measures. Observed timings, frequency and process quality remain unknown until the incident and baseline workflow are available.

| Measure | Baseline | Proposed verification |
| --- | --- | --- |
| Time to a decision-ready comparison | Time the observed workflow from receiving identical inputs to listing gaps, feasible options and costs. Record tool setup separately. | Repeat the exercise with the prototype on the same fixture. Report both timings and any incorrect or missing outputs. Set an improvement target after measuring the baseline. |
| Coverage and constraints | Independently enumerate demands, qualified providers and capacity by planning period. Confirm expected uncovered periods and feasible assignments manually. | Require exact agreement with the independently reviewed fixture for baseline, shortage and two recoveries. Record units and avoid counting the same capacity twice. |
| Explainability | Record how the current workflow communicates why a downstream service is affected, if it does. | Have a reviewer trace every displayed example consequence to the original event through model relationships or a capacity constraint. |
| Recovery trade-offs | Observe whether the current method provides comparable coverage, residual gaps and cost. | Show two evaluated candidate recoveries on the same assumptions and horizon. Review costs and coverage against independently expected values. |
| Reproducibility and isolation | Save the input graph and baseline before the scenario. Record how the current process handles hypothetical edits. | Repeat the same simulation with the same snapshot and rules. Compare material outputs and verify the original graph is unchanged through the scenario and subsequent history access. |
| Keyless runnable demo | Use a clean local environment with no external AI API key. | Follow the release instructions from setup to reopening the saved comparison. Check a user from another organisation cannot access the result. |

Successful synthetic verification would establish correctness for the example. Numerical fixture expectations belong to Design and Test. A synthetic comparison can measure prototype performance on that exercise. A claim about real-world savings requires an observed workflow measured on comparable inputs. Stage 1 review evaluates the discovery rationale and scope with these limitations visible. See the [review checkpoint](STAGE_REVIEW.md).
