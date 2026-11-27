# Stage 1 — Understand

Validate a problem the developer has personally experienced and identify a measurable, feasible use case for a one-month solo build. Education and teacher shortage are starting hypotheses.

## Interview sequence

1. **Incident and workflow.** Ask for one firsthand case, who was involved, the decision they faced, how they traced impacts and what went wrong or took extra effort.
2. **Frequency, consequences and alternatives.** Establish how often it happens, the cost or service impact, what existing systems cover, and where the workflow still depends on manual reconciliation. Record measurements, estimates and unknowns explicitly.
3. **Scope and success.** Compare the strongest education and institutional use cases. Establish available time, data and constraints. Agree on a baseline workflow and a measurable improvement; use anonymised examples and synthetic demo data.

## First interview response

One anonymised incident is enough to start. An incident from a school or an institutional asset project is equally useful at this point.

| Capture | What to include |
| --- | --- |
| Trigger and decision | What changed and what someone needed to decide |
| Current workflow | Who handled the decision, what they checked and where they had to piece information together |
| Observed consequence | What took extra time, was missed or had to be redone. Include a rough figure if remembered and label it as an estimate. |

Use the response to identify the workflow and candidate baseline measures for the second interview round. Record missing figures as unknown. The first response is pending.

## Deliverables after the interview

| File | Expected content |
| --- | --- |
| `PROBLEM_STATEMENT.md` | Firsthand problem, affected users and the decision at stake |
| `USER_DISCOVERY.md` | Anonymised interview notes, workflow, observed effects and open questions |
| `ROOT_CAUSE_ANALYSIS.md` | Evidence for process and data gaps and plausible alternative explanations |
| `COMPETITOR_ANALYSIS.md` | Sourced comparison of existing tools and manual alternatives, with remaining uncertainty |
| `PROPOSED_SOLUTION.md` | Proposed workflow, initial use case and testable differentiation |
| `FEASIBILITY.md` | One-month time budget, data needs, core technical risks and scope trade-offs |
| `SUCCESS_CRITERIA.md` | Baseline measures, proposed targets and a verification method |

Stage 1 is ready for approval when the developer confirms the incident and workflow, the comparison and rationale support a first use case, and success criteria have an observable baseline and verification method. Keep work within Understand until the developer reviews and explicitly approves the findings. Track evidence in the [session index](../../evidence/README.md).
