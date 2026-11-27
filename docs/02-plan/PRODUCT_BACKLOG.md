# Product backlog

Work is ordered by the first usable vertical slice and its release gates. Story links, milestone details and exit tests are in the [story catalogue](USER_STORIES.md), [roadmap](ROADMAP.md) and [test plan](TEST_PLAN.md). All implementation items are pending.

| Order | Backlog item | Priority | Milestone | Stories or work | Dependency | Complexity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Approve constraints, contracts, threat model and fixture expectations | Must | M1 | Design and review | Stage 2 approval | L |
| 2 | Local foundation, authentication and workspace isolation | Must | M2 | US-ORG-001 | M1 approval | M |
| 3 | Graph, seed and first immutable run through both services | Must | M3 | US-GRAPH-001, US-STUDIO-001, US-ENGINE-001 | M2 and input contract | L |
| 4 | Complete coverage rules, causal presentation and history | Must | M4 | US-ENGINE-001, US-STUDIO-002 | Working slice | L |
| 5 | Two recovery evaluations and same-run comparison | Must | M5 | US-REC-001, US-COMP-001 | M4 correctness | L |
| 6 | Independent, accessibility, performance and security verification | Must | M6 | Cross-cutting, US-RELEASE-001 | Core works end to end | L |
| 7 | Findings, human triage and approved regression fixes | Must | M7 | Review | M6 results | M |
| 8 | Clean Docker release, smoke and rollback instructions | Must | M8 | US-RELEASE-001 | M7 approval | M |
| 9 | GitHub Actions, evidence check and submission package | Must | M9 | US-RELEASE-001 | M8, external approval where applicable | M |
| 10 | Risk flags, replay and Decision Tournament | Should | MO | US-RISK-001, US-STUDIO-003, US-COMP-002 | Accepted Must workflow and spare hours | M |
| 11 | Validated imports, AI and bounded reverse search | Should | MO | US-CON-001, US-AI-001, US-OPT-001 | Accepted Must workflow and separate integration review | L |
| 12 | Reporting, templates, analytics, visual rules and scheduled sync | Could | MF | US-EXT-001 | Future capacity and approval | L |
