# Test plan

All cases are planned. Begin verification during Build. Every implementation milestone adds and runs the relevant cases. Stage 5 extends coverage and repeats the critical tests using independent expected outcomes. See the [traceability matrix](REQUIREMENTS_TRACEABILITY.md).

## Planned cases

| ID | Level | Fixture and expected condition | First stage |
| --- | --- | --- | --- |
| T01 | Laravel feature and browser | Register, sign in and out, create a workspace and switch between owned workspaces. Guest and foreign tenant requests are denied. | Build M2 |
| T02 | Laravel feature and browser | Seed two isolated fixture tenants, create/edit/remove typed entities and edges, reject invalid references, inspect graph and its structured view. | Build M3 |
| T03 | Laravel unit and feature | Validate forms and supported event types, foreign targets, duplicate or conflicting events, payload and numeric limits. Errors leave persisted runs coherent. | Build M3 |
| T04 | Laravel feature and contract | Capture input, simulate, edit live graph, then replay the old snapshot. Compare canonical snapshot data and outputs to the originals. Test capture concurrent with a live edit and verify consistency. | Build M3 |
| T05 | Python unit and integration | Repeat identical and reordered equivalent inputs and compare canonical material results. A rule or engine version change is visible in provenance. | Build M3 |
| T06 | Python correctness and browser | Compare exact affected IDs and paths for a single edge, chain, redundant providers and converging paths. For a supported cycle, verify its expected result and termination. For an unsupported cycle, verify explicit rejection. Count each impact once. | Build M4 |
| T07 | Python unit and correctness | Independently calculate allocations and coverage for shared providers, eligible and ineligible staff, no provider, zero demand and incompatible units. Assert provider totals stay within their capacity and covered plus uncovered periods reconcile to demand. Verify the agreed zero-demand policy. | Build M4 |
| T08 | Laravel feature and integration | Save and reopen authorised history with exact versions, outcomes and audit events. Simulate retries and failed runs and prove no duplicate completion or partially persisted result appears. | Build M4 |
| T09 | Python correctness and Laravel integration | Compare reallocation and substitute actions to independent fixture costs and coverage. An over-capacity or unqualified action reports infeasibility with no live writes. | Build M5 |
| T10 | Browser E2E and feature | Run the keyless twelve-step demo from a seeded account. Verify all four comparison outcomes, shared units, history, original graph and invalid comparison. | Build M5 |
| T11 | Laravel security and tenant isolation | Exercise two users and organisations, browser sessions and foreign references for every read/write surface. Verify permission and CSRF enforcement, cookie/security config, encoding, safe query usage, throttling and redaction. | Build M2 onward |
| T12 | API contract and security | Exercise authenticated request validation, compatibility, bounds, timeout, malformed responses, unavailable engine, and persistence failure. Confirm the engine is private and has no DB write credentials. | Build M3 |
| T13 | Browser and accessibility | Walk the full demo by keyboard, inspect focus order and visibility, accessible names, error announcements, non-colour signals and structured graph equivalent. Run an automated scan and manually verify contrast and keyboard behavior. | Build M3 onward, Stage 5 repeat |
| T14 | Performance and limit tests | Measure keyless end-to-end run time and graph readiness at agreed fixture sizes. Check slow, invalid and over-limit requests terminate with a usable error. | Stage 5 M6 |
| T15 | Automated quality, CI and release smoke | Run PHP and Python suites, applicable static checks, frontend build and Playwright flow. Repeat against a clean local Docker deployment. Validate workflow failure behavior and record any observed CI results. | Build M2 onward, M8–M9 repeat |
| T16 | Python optimisation | Compare attainable and unattainable targets against an independent bounded fixture, including an interrupted search. | Optional MO |
| T17 | Integration and browser | Stub valid and untrusted AI responses. Verify confirmation, supported facts, validation, missing-key availability and error fallback. | Optional MO |
| T18 | Laravel feature and security | Validate both formats and reject malformed, foreign and oversized rows. Verify preview parity and atomic updates. | Optional MO |
| T19 | Python and browser | Compare vulnerability output for single-provider and redundant examples. Confirm supporting IDs. | Optional MO |
| T20 | Browser accessibility | Verify propagation order, pause and reduced-motion behavior. | Optional MO |
| T21 | Browser and feature | Compare at least two saved options in the Decision Tournament. Confirm known cost and coverage differences and provenance. Flag incompatible inputs, suppress their deltas and deny other tenants’ saved options. | Optional MO |
| T22 | Feature-specific checks | Verify PDF provenance, second fixture, known graph metric, rule preview or scheduled success and failure per approved feature. | Future MF |

## Performance and accessibility evaluation

For planning, propose warm p95 at or below 2 seconds for a standard fixture run from submission to visible results, and p95 at or below 2 seconds for graph readiness from navigation to usable node inspection. These are provisional interaction budgets for a small live demo. They have no measured baseline yet. In M1, agree the reference host (developer Docker host with OS, CPU, RAM, container limits, browser and versions recorded), seed sizes and request limits. Use the golden school fixture and a deterministically generated graph with five times its node and edge counts where supported. Record sizes, scenario actions and fixture seeds, one cold run separately, and at least 20 warm repetitions per fixture with one active user under the same configuration. Report median, p95, failures, server timings and client readiness. Establish scale targets and a hard execution timeout in M1 before benchmarking, and report any unsupported scale explicitly.

Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) AA as the proposed reference for the tested workflow, including keyboard operation, focus, labels, contrast and status messages. Record evaluated criteria and actual manual and automated findings. The proposed tests cover the demonstration path.

## Regression and release rules

For each defect, reproduce it, agree expected behaviour, add a focused assertion, apply approved fixes where required and rerun related suites. In Review, present findings before fixes. Keep expected numbers in an independently prepared ledger and exclude timestamps, generated run IDs and unrelated timing metadata from deterministic outcome comparisons. Store actual environment, commands, fixture versions and pass or fail results in evidence. Require all Must criteria, no unresolved critical correctness or tenant-isolation failures, and an approved clean-start verification before calling the release ready.
