# Synthetic school and correctness fixtures

All names are fictional. No student-level records are needed. Use a one-week horizon, integer teaching periods and currency INR in minor units. Fixture alias IDs map to the UUID pattern `00000000-0000-4000-8000-000000000NNN` with three-digit N in the final positions. Preserve the order in the table for tie-breaks. Use distinct deterministic namespaces or seeded UUIDs for organisation, type, edge and group records.

## Small correctness fixture

| N | Alias | Type and intrinsic state | Capacity, demand or condition |
| --- | --- | --- | --- |
| 001 | A · Alder | Teacher, running | Capacity 6, maths |
| 002 | B · Birch | Teacher, running | Capacity 4, maths and science |
| 003 | C · Cedar | Teacher, running | Capacity 3, science |
| 004 | S · Spruce | Qualified substitute, unavailable standby | Maths, activation purchases up to 3 periods |
| 010 | M · Mathematics | Class, running | Demand 6, maths |
| 011 | F · Science | Class, running | Demand 4, science |
| 012 | R · Room | Classroom, running | Hard prerequisite of M |
| 020 | AC · Academic service | Service, running | ALL of M and F running |
| 030 | P · Primary | Server, running | Portal and lab sign-in provider |
| 031 | Q · Backup | Server, running | Redundant portal provider |
| 032 | Portal | Software service, running | ANY of P and Q running |
| 034 | Lab sign-in | Software service, running | ALL of P running |
| 040 | STEM | Department, running | Administrative context only |
| 041 | Group North | Student group, running | Class association only |

Edges A→M, B→M, B→F, C→F, S→M are allocation edges grouped on M and F. Maths and science are subjects recorded as qualifications; both use the same periods/week unit and pool so B cannot contribute four periods to each. R→M, M→AC, F→AC, P→Portal, Q→Portal, P→Lab sign-in are operational edges. Group North has a containment association and STEM has administrative associations, with no propagation. Subject counts and room constraints do not model individual time slots.

Candidate `reserve-science` reserves B→F = 1 for 2,000 minor units, representing a synthetic reassignment overhead. Candidate `activate-substitute` enables S for 3 maths periods at a total synthetic activation cost of 15,000 minor units. Prices are for the same planning week.

## Independently derived expected outcomes

| Case | Positive allocations | M served / unmet | F served / unmet | Overall | AC | Incremental recovery cost |
| --- | --- | --- | --- | --- | --- | --- |
| Baseline | A→M 6, B→F 4 | 6 / 0 | 4 / 0 | 10/10 | Running | 0 |
| A unavailable | B→M 4, C→F 3 | 4 / 2 | 3 / 1 | 7/10 | Unavailable | 0 |
| A unavailable + reserve-science | B→M 3, B→F 1, C→F 3 | 3 / 3 | 4 / 0 | 7/10 | Unavailable | 2,000 |
| A unavailable + activate-substitute | B→M 3, B→F 1, C→F 3, S→M 3 | 6 / 0 | 4 / 0 | 10/10 | Running | 15,000 |

For the baseline, A fills M first and B fills F. After A's loss, the eligible remaining supply is seven. With B ordered first, B fills four maths periods and C fills three science periods. A reservation of one B period to science leaves three B periods for maths. With S active and M full after the first two S periods, the final augmenting path exchanges a B maths allocation for a B science allocation, which makes all ten periods serviceable. The upper bound is demand 10, and the displayed allocation attains it. A 100% target with minimum-cost search and budget 15,000 should return the S-only option after full enumeration of unchanged, each single action and the combined option. Combined cost 17,000 is over budget. At budget 14,999, no catalogue option meets 100%.

| Further verification | Exact expected outcome |
| --- | --- |
| A unavailable | Direct A. Indirect M and F degraded, AC unavailable. Graph paths end at actual changed dependents. All support services unchanged. |
| Primary P unavailable | Direct P, indirect Lab sign-in unavailable. Portal running through Q. Teaching remains 10/10. |
| P and Q unavailable | Direct P and Q. Portal and Lab sign-in unavailable. Teaching remains 10/10. |
| Reserve B→F five periods as a bounded invalid candidate variant | Infeasible. B capacity and F demand are both four. A trusted fixture catalogue variant permits attempting the quantity so the capacity check is exercised. |
| Reserve C→M one period as an invalid candidate variant | Infeasible, no eligible pair. No allocation or live writes. |
| Add operational AC→M | Reject with unsupported_cycle before calculation. The SCC is M and AC. |
| Add operational AC→B | Reject with unsupported_cycle if the return path B→M/F→AC exists in the same propagating graph. For a DAG feedback-only variant, add M→an otherwise independent capacity provider used solely by a new class and expect unsupported_allocation_feedback. |
| Zero demand or invalid unit | D = 0 produces 0/0 with N/A display for that consumer and running if hard gates pass. A mixed-unit allocation edge is rejected. |

For exact retention and graph mutation checks, save snapshot digest and live graph revision, run all cases, edit a live label, and reopen old results. Digests and results stay tied to the old revision. A new snapshot records the edit.

## Full demonstration seed design

Keep the small fixture intact as STEM's visible decision area in fictional Northbridge Learning Academy. Add two departments (Humanities and Applied Learning), four teachers and two groups/classes per department, one room per class and one operational academic service per department. For each new department use teachers numbered 1–4 with capacities 4, 4, 3 and 3. Teachers 1 and 2 qualify only for subject A; teachers 3 and 4 only for subject B. Classes demand 6 and 5 respectively, share their department's teaching scope, and require their own room. Department service requires both classes. Add a facilities node, lab room and lab services, and retain the primary/backup portal dependency. Use administrative links for departments and containment links for rooms/groups. New classes have 11/11 coverage per department with independent eligibility. Their combined 22 periods remain covered after A's shortage. Full fixture coverage is therefore 32/32 baseline, 29/32 shortage, 29/32 reallocation and 32/32 substitute, with the same STEM causal path and costs. No cross-department eligible allocation edges for this version.

Version both fixture definitions, prices, expected outcome ledger, and generated IDs. Export only synthetic rows. A benchmark can deterministically clone independent graph regions up to five times the fixture, staying within the agreed node, edge and byte limits. Exact full seed files belong to Build.
