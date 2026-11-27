# Session 014 · Milestone 4.4 Impact Studio

- **Date** · 27 November 2026
- **Application** · Codex desktop on Windows
- **Baseline** · `65f6006`
- **Prompt** · [Verbatim milestone brief](014-original-prompt.txt). Source SHA-256 before Git line-ending normalisation was `676f93f5d16b4882b3a6121d219098ff6333a7570d9e8e1abb0a1587b598f34e`.

## Developer decisions and settings

The brief directed implementation after verifying the foundation, graph, theme and engine work, with an approval gate before Milestone 4.5. The developer replied “ok do it” to the recommendation and supplied no displayed model or effort.

| Field | Entry |
| --- | --- |
| Recommended model | GPT‑6.2 Sol for routine frontend work. GPT‑6.2 Astra for causal graph and integration work. |
| Recommended reasoning effort | Medium for routine implementation. High for complex graph and causal integration. |
| Actual model used | Pending developer confirmation. |
| Actual reasoning effort | Pending developer confirmation. |
| Selection rationale | Existing form and design-system conventions suit Medium. Immutable projections, causal graph state and real-service integration justify High. |
| Reason for deviation | Pending confirmation of the actual settings. |

## Implementation and verification

Explored the existing repository, approved requirements, traceability, audit, UX and service contracts. Reused React Flow, Inertia forms and the established semantic colours. Used Laravel snapshot and run orchestration with the existing engine and boolean/threshold results. Added optional notes, an ordered draft, current or saved snapshot selection, a historical graph projection and paginated scoped history. Implemented separate graph and list views, an expanded dialog, static path inspection, and baseline, outcome and allocation views. Reviewed tenant-scoped queries and payload bounds. Ran PHP, Python, TypeScript and production build checks, headless Edge with real local services, contrast sampling and local Git review.

| Check | Observed outcome |
| --- | --- |
| Prerequisite FastAPI readiness and PHPUnit | Engine 0.1.0 with schema 1.0. Existing Laravel suite passed 48 tests and 402 assertions. |
| `python -m pytest -q` in `simulation-engine` | 18 passed on Python 3.13.13. |
| `php vendor/bin/pint`, `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress`, `php vendor/bin/phpunit` | Passed on PHP 8.4.28 with 52 tests and 572 assertions. |
| `npm run check`, `npm run build`, `npm run types:check` | Passed on Node 22.23.5. The bundler retained the existing React compiler runtime directive warning. |
| `node tests/browser/impact-studio.cjs` with installed Edge and the local Playwright module | Recorded the native workflow, screenshot and timing evidence. The network hold only exposed the actual submitting state before the real request reached Laravel. An alternate local Laravel instance pointed to an unavailable engine and exercised the failure screen. [Browser receipt](../test-results/014-impact-studio-browser.json). |
| `node .local/browser-smoke/graph.cjs` | Existing graph seed, map and controls, relationship and entity editing, keyboard list and mobile width passed. |
| `git diff --cached --check` and staged credential-pattern scan | Reviewed code, documentation and synthetic evidence before the local commits. |

The first type check surfaced an unknown error value and the first lint run found a type inference warning in chart captions. Narrowed the error messages to strings and made the chart labels and ratios typed tuples. A browser check showed that causal selection needed to activate its recorded path immediately. Added automatic selection, an explicit focus mode and wider path-only spacing. The extended run revealed that numeric route throttles shared an account-wide counter. Scoped run and capture quotas independently, kept ten run attempts per minute, and added a regression test and browser feedback for throttled submissions. The pagination fixture bypasses the throttle so it can exercise more than one page, and a separate feature test checks the real run limit.

## Screenshots and receipts

- [Workspace](../screenshots/014-studio-workspace.png), [Scenario Builder](../screenshots/014-studio-builder.png), and [submitting state](../screenshots/014-studio-submitting.png).
- [Dark outcome](../screenshots/014-studio-outcome-dark.png), [light outcome and metrics](../screenshots/014-studio-outcome-light.png), and [focused causal graph](../screenshots/014-studio-focused-path.png).
- [Causal inspector](../screenshots/014-studio-causal-inspector.png), [allocation inspector](../screenshots/014-studio-allocation.png), and [history](../screenshots/014-studio-history.png).
- [Infrastructure redundancy](../screenshots/014-studio-redundancy.png), [mobile layout](../screenshots/014-studio-mobile.png), and [service-unavailable state](../screenshots/014-studio-service-unavailable.png).

## Local commits

- `d234e1eba99583882b0f8f951957cf045a5c272d` implements and verifies the Impact Studio workspace and scoped Laravel operations.
- `4bbe952492b01f2f8c755698456884a0e440b300` records the repeatable Edge scenarios.
- The subsequent evidence commit contains this record, the original brief, the browser receipt and the screenshots. The next stage remains at the human approval gate.
