# Root cause analysis

The developer’s experience supports exploring a gap between records management and operational impact reasoning. The causes below are hypotheses. Product documentation shows that several classes of tools already address parts of the problem. The fit of those tools to the target workflow is untested. [Competitor analysis](COMPETITOR_ANALYSIS.md)

| Hypothesis | Predicted observation | How to check |
| --- | --- | --- |
| Dependencies are split across records | The coordinator joins timetable, availability and qualification records before identifying coverage gaps | List the records and trace one real decision step by step |
| Indirect consequences are difficult to trace | A downstream activity is found late or requires a separate check | Ask what was affected beyond the immediate class, when it became known and how it was discovered |
| Substitute capacity is shared | Two apparently feasible assignments compete for the same qualified resource | Identify whether any candidate assignments conflicted or displaced existing coverage |
| Comparing alternatives requires duplicate work | Cost and coverage are recalculated manually for each proposed recovery | Look for repeated steps and establish how decision-makers formed their comparison |
| The main delay comes from incomplete or stale inputs | The team waits for an authoritative availability or qualification update | Compare time spent collecting input with time spent analysing it |
| The main delay comes from approvals or lack of available staff | The team identifies the impact quickly and waits for approval or an actual substitute | Trace the timing from detection to decision and from decision to execution |

If reliable source data or approval is the main bottleneck, the simulator may help evaluate choices after those inputs are resolved. If a timetable tool already produces an adequate answer, check whether cross-service traces or reviewable recovery comparisons change the decision. A walkthrough showing adequate coverage and little rework would weaken the case for a separate tool.
