# Session 017 · Milestone 4.5 decision comparison and explainable impact intelligence

- **Date** · 30 November 2026
- **Application** · Codex desktop on Windows
- **Verified prerequisite** · Responsive Impact Studio fix in `a7ea03142d9949fd5e4a3bf02dce9db7c4282a18`.
- **Developer authorisation** · After choosing the combined scope of Nexus Recovery and independently saved decision comparison, the developer replied “accept” to the explicit request to approve Milestone 4.4 and begin 4.5.
- **Objective** · Compare deterministic recovery options and independently saved scenarios against frozen evidence, and explain measurable trade-offs without unsupported scoring.

## Developer approval

On 30 November 2026, the developer replied “approved” after receiving the Milestone 4.5 implementation and verification report for local commit `adcbf78ac5f7ee118b042ae1baacab9baa33871c`. This records acceptance of Milestone 4.5 at the Build checkpoint. Stage 5 — Test awaits developer direction.

## Approach

The implementation reuses the bounded FastAPI request path, graph policy, residual allocator, Laravel result validator and Impact Studio graph and evidence components. Recovery uses a frozen synthetic catalogue, a tenant-scoped idempotency key and lease, a separate immutable candidate result, and strict response verification. Saved comparisons suppress numerical columns for incompatible runs. Assessment derives a leader or tie on a user-selected measure.

The engine initially rejected nonzero reserved ledger amounts at its output schema. The recovery fixture exposed this and the schema now permits bounded quantities. Laravel still verifies a zero reserved amount on ordinary runs and checks exact requested reservations on recovery. The production build surfaced a form type mismatch in the new recovery form, which was corrected before the final TypeScript check. The live browser confirmed both recovery totals, with a subsequent test update scoping repeated Science evidence to the reservation disclosure.

PostgreSQL test refreshes exposed an existing trigger function after dropping test tables. The migration now uses `CREATE OR REPLACE FUNCTION`, consistent with the existing simulation migration. Visual review also exposed a mismatch between the workspace header and the authorised organisation of a bookmarked route. The shared shell now uses the organisation resolved by the route middleware, and Edge exercises this after visiting a different synthetic workspace.

## Files and verification

- Engine and contract · `simulation-engine/app/engine/recovery.py`, the shared graph, allocation and simulation modules, and the private API schemas and tests.
- Application and persistence · `RecoveryCoordinator.php`, `DecisionComparisonController.php`, the recovery migration, scoped workspace middleware and compatible snapshot/result contracts.
- Workspace and evidence · the decision page, shared Studio components, independent comparison and recovery panels, Playwright workflow, lifecycle records, browser receipts and screenshots.

| Command | Observed result |
| --- | --- |
| `php vendor/bin/phpunit` | 53 passed, 628 assertions against dedicated local PostgreSQL. Includes compatible and incompatible comparisons, cross-tenant access, missing catalogue and empty result state. |
| `python -m pytest -q` in `simulation-engine` | 23 passed. Includes fixture amounts and class allocations, budget and capacity infeasibility, input order, authenticated recovery, price override rejection, and existing cycle and shortage regressions. |
| `php vendor/bin/pint --dirty` and `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress` | Passed. |
| `npm run types:check`, `npm run check`, `npm run build` | Passed. The existing React compiler directive warning remains. |
| `node tests/browser/impact-studio.cjs` | Verified the real school scenario, both recovery candidates, the budget constraint, saved scenario duplication and independent editing, incompatible-basis exclusion, cause inspection and responsive comparison. |

The retained browser run measured heading, column-header and body text contrast in both themes and checked table reachability at 390 CSS px. Results are synthetic. Docker startup, complete accessibility conformance and release load testing remain open.

[Browser results](../test-results/017-decision-comparison-browser.json) · [Saved decision comparison](../screenshots/017-decision-comparison.png) · [Recovery trade-offs](../screenshots/017-decision-recovery.png) · [Mobile comparison](../screenshots/017-decision-mobile.png)

## Codex settings and capabilities

GPT‑6.2 Astra at High was the recommended setting for cross-language contract and deterministic recovery work. The runtime identifies the GPT‑6 model family. The exact displayed variant and reasoning effort remain pending developer confirmation. Codex inspected source, lifecycle evidence and Git, edited PHP, Python and React, worked through integration failures, used the terminal to run analysis and tests, and used Playwright to operate installed Edge against loopback services and capture synthetic evidence.

## Scope and competition alignment

- Lifecycle coverage. The approved prerequisite, original roadmap and updated implementation and test evidence connect Build to the Plan and Design contracts.
- Codex capability use and fit. The evidence records cross-stack implementation, deterministic fixture testing, scoped persistence checks and real browser workflows.
- Model and effort discipline. Recommended and observable settings are recorded separately.
- Working result and engineering craft. Recovery and saved decisions use actual engine metrics, bounded tenant-scoped access and immutable provenance.
- Problem and originality. The synthetic school illustrates why a shared staffing constraint can shift a shortage between classes without changing overall coverage. The standby option shows how a higher cost can eliminate the shortage.

[Implementation and technical scope](../../docs/04-build/DECISION_COMPARISON_IMPLEMENTATION.md) · [Prior approval checkpoint](016-impact-studio-responsive-prerequisite.md)
