# Stage 4 Build readiness review

**30 November 2026 · Audit baseline `7a8a322`.**

The developer accepted the audited Build at `296b27f` on 30 November 2026 and authorised M6. [Decision log](../../evidence/HUMAN_DECISIONS.md)

## Executive summary

**Decision C · Mandatory Build milestones are complete and ready for human acceptance.** The audit covered the approved roadmap through M5 and found one recovery defect. A catalogue standby with no eligible allocation edge had been accepted as a paid option despite supplying no class. The corrected engine rejects it before evaluation, and a regression test covers the exact case. The comparison now labels gross recovery, displaced shortage and net recovery separately. The next lifecycle stage is **Stage 5 — Test, M6**, subject to developer approval. [Original roadmap](../02-plan/ROADMAP.md) · [Implementation blueprint](../03-design/IMPLEMENTATION_BLUEPRINT.md) · [Milestone 4.5 review](MILESTONE_4_5_REVIEW.md)

## Milestone completion matrix

| Assigned milestone | Acceptance and implementation | Verification | Limits and approval |
| --- | --- | --- | --- |
| 4.1 — Application Foundation | T01 and M2. Account lifecycle, owner-scoped workspaces, PostgreSQL roles and private authenticated readiness. | Foundation evidence covers registration, sign-out, workspace switching, isolated PostgreSQL, cross-tenant rejection and CSRF. The current PHP suite reran authentication and workspace tests. | Complete for Build. Approval is recorded. Native startup and Compose configuration are verified, with clean Docker startup later in M8. [Foundation](APPLICATION_FOUNDATION.md) · [Session 008](../../evidence/sessions/008-milestone-4-1-foundation.md) |
| 4.2 — Nexus Graph | T02 and M3. Scoped typed graph editing, qualified dependencies, deterministic synthetic seed, React Flow and structured list. | The original browser record covers pan, zoom, fit, keyboard list and edits. This audit reseeded the full graph, reopened it as a list and renamed a teacher during snapshot verification. PHP reran tenant and graph constraints. | Complete for Build. Graph removal and edits have existing feature coverage. The 4.3 brief required verification before dependent work. A separate explicit approval receipt for 4.2 was not found in the decision log. [Graph implementation](NEXUS_GRAPH_IMPLEMENTATION.md) · [Session 011](../../evidence/sessions/011-milestone-4-2-nexus-graph.md) |
| 4.2.1 — UI/UX Polish | Existing appearance submilestone. Semantic light/dark styling, readable graph labels and System theme changes. | The appearance record includes computed dark contrast and live theme switching. Current Edge run sampled both themes, graph and comparator text, controls and visible focus. | Complete for Build. Formal accessibility conformance remains open under T13. A standalone approval receipt for appearance work was not found. [Appearance evidence](../../evidence/sessions/012-nexus-graph-dark-mode.md) |
| 4.3 — Nexus Engine | T03–T07, T11 and T12. Immutable snapshots, canonical hashes, bounded deterministic allocation, dependency outcomes, structured causes and result persistence. | Current Python suite rechecked exact fixtures, qualification and capacity, redundancy, unsupported cycles, deadlines and result equivalence. Laravel and Edge verified persistence, preserved results and scoped access. | Complete for Build. The 4.4 brief authorised dependent work subject to verification. Weekly aggregates exclude timetable slots. Release p95 remains for M6. [Engine review](MILESTONE_4_3_REVIEW.md) |
| 4.4 — Impact Studio | T08 and the original Studio brief. Scenario builder, engine-backed graph and metrics, causes, allocation, history and responsive comparison. | Edge verified the pending submit state, saved scenario reopen, impact filters, paths, history, failure feedback and small-screen reachability. The 4.4 review records the previous responsive correction. | Complete for Build and explicitly accepted. Animated propagation remains a Should feature. [Studio review](MILESTONE_4_4_REVIEW.md) |
| 4.5 — Nexus Recovery | M5, T09 and T10. Independent same-shortage recovery alternatives, costs, feasibility, comparison and explainable class effects. The developer also approved the saved-decision comparison scope. | Edge observed 3 uncovered periods, reserve at ₹20 with 3 uncovered and standby at ₹150 with none. The new Python regression verifies rejected standby with no eligible allocation edge. Live replay rechecked the original input and material output. | Complete for Build. The previous implementation was approved at `adcbf78`. The current audit and its fixes are presented for final Build acceptance. [Recovery review](MILESTONE_4_5_REVIEW.md) · [Approval record](../../evidence/HUMAN_DECISIONS.md) |

## Recovery results and end-to-end verification

Fresh synthetic workspaces entered through registration and Nexus Graph. Edge seeded the school, inspected teacher and class relationships, captured a snapshot and ran Alder's shortage through Laravel and FastAPI. The graph highlighted Mathematics and showed causal evidence. Both recovery evaluations shared the frozen snapshot, original shortage and 32-period baseline. A separate real candidate submission reproduced the standby input and result hashes, and the saved shortage and graph stayed unchanged. [Recovery results and ledger](MILESTONE_4_5_REVIEW.md) · [Browser receipt](../../evidence/test-results/018-build-readiness-browser.json)

| Option | Weekly allocation | Uncovered | Gross restored | Displaced | Net restored | Incremental cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Reserve Birch for Science | 29 / 32 | 3 | 1 | 1 | 0 | ₹20 |
| Activate Spruce | 32 / 32 | 0 | 3 | 0 | 3 | ₹150 |

## Engineering quality and UI findings

- PHP passed 53 tests and 628 assertions against isolated PostgreSQL, plus Pint and PHPStan. Python passed 24 tests. TypeScript, frontend lint and formatting, and the production build passed. The bundler retains its React compiler directive warning. [Commands and outcomes](../../evidence/sessions/018-build-readiness-audit.md)
- The native path exercised actual engine calls and persisted results. Test fakes remain test fixtures. The synthetic graph, catalogue prices and independent expected outcomes are fixtures; the live UI reads calculated coverage and ledger quantities. Recovery and simulation inputs are scoped and bounded. The fixed eligibility check uses the engine's already validated threshold edges, with no added dependency or snapshot write.
- Edge exercised existing design-system surfaces, title and label hierarchy, visible focus and keyboard selection, loading and empty-metric states, service failures, navigation, and mobile tables. Sampled comparison text contrast minima were 6.95:1 in light and 8.57:1 in dark. Gross gain and displacement have explicit labels, including the zero net result. Full accessibility scanning and assistive-technology testing remain M6 work. [Mobile comparison](../../evidence/screenshots/018-comparison-mobile.png) · [Unavailable-engine view](../../evidence/screenshots/018-failed-engine.png)
- The final native browser pass measured 879 ms for initial graph readiness, 885 ms from release of the held teacher submit to result, and 1,493 ms for the 20-event outcome. These are individual samples. Warm p95 and release-load performance remain open. The audit checked tracked environment files and common credential patterns. Public-release secret and dependency review remain part of the release path.

## Remaining Build milestones and deferred features

The original roadmap ends Build at **M5**, after recovery comparison and the keyless demonstration. There is no further mandatory Stage 4 milestone. The later Docker release and automation milestones remain **M8 Deploy** and **M9 Automate**. [Approved roadmap](../02-plan/ROADMAP.md)

| Planned capability | Original priority and observed status |
| --- | --- |
| Nexus Optimizer | Should, optional MO. Bounded reverse search for a target, budget and constraints remains deferred. Existing explicit recovery evaluation covers Must work. |
| Impact Radar | Should, optional MO. Standalone graph risk assessment and persistent risk flags remain deferred. Current causal and dependency evidence belongs to Studio. |
| Nexus Compare | Must same-run baseline, shortage, recovery, feasibility, costs and coverage are implemented in Decision comparison. Independently saved scenarios were delivered under the additional approved 4.5 scope. Standalone shortage scenarios carry no financial loss model. |
| Nexus Connect, Nexus AI and propagation replay | Should, optional MO. CSV/JSON import, assisted scenario drafting and ordered animation remain deferred. The core demonstration runs keyless and uses static causal evidence. |
| Reports, extra templates, visual rules, scheduled imports and advanced analytics | Could, future MF. Outside the Build gate. |

## Competition submission and Evidence Pack

The public organiser page confirms a month-long Build with Codex contest, a live build and submission flow. The exact entrant deadline, full rubric rules and release-artifact requirements still need confirmation from the participant materials. The five weights below are supplied in the audit brief. [GeeksforGeeks Build with Codex](https://www.geeksforgeeks.org/build-with-codex)

| Judging criterion | Available evidence and remaining gap |
| --- | --- |
| Lifecycle Coverage and Depth · 30 marks | Approved Understand, Plan and Design plus native Build evidence and milestone checkpoints. Formal Test, Review, Deploy and Automate remain. |
| Codex Capability Use and Fit · 25 marks | Evidence records repository inspection, bounded fixes, independent fixtures, terminal checks and browser verification. Release and CI receipts remain open. |
| Model and Reasoning-Effort Discipline · 20 marks | Session entries distinguish actual observable family from recommendations. The exact displayed variant and actual effort remain unverified. |
| Working Result and Engineering Craft · 15 marks | Native school workflow, repeatable calculations, meaningful Git history, tracked regression tests, AGENTS.md and live local evidence. No configured Git remote, publicly verified repository or validated clean Docker release at the audit baseline. |
| Problem Worth Solving and Originality · 10 marks | The synthetic example demonstrates unequal class effects under shared capacity even when the overall recovery is zero. A verified real incident, measured baseline and measured time savings remain open. |

The Evidence Pack now includes the audit session, correction rationale, numerical receipt, current screenshots, capability and model records, and approval provenance. Published submission materials still need the authorised public repository, a verified demo URL or runnable release, release checks and inspection for private data. [Evidence Pack](../../evidence/README.md) · [Audit session](../../evidence/sessions/018-build-readiness-audit.md)

## Blocking issues and human decision

No unresolved mandatory Build defect was found in the verified scope after correction. The additional repeat and the optional failure path were verified in separate browser passes to stay within the account-level submission budget. Release and formal conformance checks remain open at their planned milestones.

**Requested decision** · Accept the audited Stage 4 Build and explicitly authorise **Stage 5 — Test, M6**. M6 repeats independent numerical, regression, security and browser checks, records accessibility and benchmark results, and ends with developer review before Stage 6. Its prerequisite is acceptance of this Build evidence. **Recommended model** · GPT‑6.2 Sol at High reasoning effort for the combined integration, security, accessibility and timing verification.

**Suggested commit message** · `fix: verify recovery eligibility and document Build readiness`
