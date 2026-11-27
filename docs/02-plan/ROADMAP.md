# Development roadmap

The competition window is one month from the workshop, with the exact submission deadline pending confirmation. The developer estimates 2–3 hours per weekday and 5–6 hours per weekend, about 80–110 hours over four weeks. The lower 80-hour envelope covers the **full month**. The 6-hour allowance for Understand and Plan is a planning estimate because elapsed effort was not tracked. Confirm the actual remaining hours, official calendar and checkpoint turnaround before committing to dates.

| Stage | Milestone and sequence | Hours | Complexity | Deliverable and human checkpoint |
| --- | --- | ---: | --- | --- |
| 1 Understand | M0 · approved | 3 estimated | M | Discovery findings, alternatives and validation gaps. Developer approval recorded, with the observed workflow still open. |
| 2 Plan | M0P · current | 3 estimated | L | SRS, scope, traceability, demo and risk review. Developer must approve before Design. |
| 3 Design | M1 · after M0P approval | 6 | L | Validate preferred stack, agree the versioned contract, document the model policy and hand-worked fixture, review threats and sketch the demo. Developer approves before Build. |
| 4 Build | M2 · after M1 | 5 | M | Local foundation, auth, tenant permissions, initial feature/security checks. |
| 4 Build | M3 · after M2 | 11 | L | Load the synthetic school, inspect the graph, capture a snapshot and run one shortage through the application and engine. Check result against M1 ledger and run T02–T05, T11 and T12. |
| 4 Build | M4 · after M3 | 11 | L | Visualise direct and downstream impacts, calculate constrained coverage, explain paths and reopen history. Check T06–T08 and exercise keyboard navigation. |
| 4 Build | M5 · after M4 | 9 | L | Evaluate two recoveries on the same basis. Check expected costs and coverage with T09 and run the keyless T10 workflow. Developer reviews Build evidence before Test. |
| 5 Test | M6 · after M5, following tests during Build | 9 | L | Independently check results, repeat regression, security and browser cases, and record accessibility and benchmark findings. Developer reviews results before Review. |
| 6 Review | M7 · after M6 | 5 | M | Severity-ranked findings with file references. Obtain approval before fixes, then rerun regressions. Developer approves release candidate. |
| 7 Deploy | M8 · after M7 | 4 | M | Locked Docker release, clean start smoke, security configuration and recovery instructions. Obtain approval for external deployment. Developer approves release evidence before Automate. |
| 8 Automate | M9 · after M8 | 2 | M | GitHub Actions checks, CI and evidence validation. Record execution where observed. Developer approves automation and submission readiness. |
| Submission | After M9 | 2 | M | Rehearse demo, screen public evidence and verify rubric links. Obtain approval before public push or publication. |
| Contingency | Hold throughout and keep remainder before submission | 10 | — | Integration, debugging, fixture corrections, review delays and final reruns. |

The envelope allocates 12 hours to discovery through Design, 36 to Build, 14 to Test and Review, 8 to release and submission, and 10 to contingency. The illustrative estimate **after Plan is 74 hours**, including contingency. If those hours remain, use the next work sessions for Design, foundation and the first working slice, then complete Build and reserve the final stretch for verification and release. Review actual hours at M1 and again at M3. Start security checks in M2 and correctness checks with each engine change. Keep documentation, run instructions and evidence alongside their changes.

**MO** is a post-Must slot for approved Should work only if measured hours and Codex capacity remain after reserving Test through submission and contingency. **MF** is a future milestone for approved Could work. No hours are committed to either. At the M3 review, compare actual velocity and remaining hours. If the budget shrinks, remove optional features, simplify graph styling and packaging presentation, and use the local Docker release path. If core verification and a runnable release still do not fit, ask the developer to decide scope and timing before committing to a reduced submission.
