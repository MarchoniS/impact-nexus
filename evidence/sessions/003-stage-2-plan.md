# Session 003 — Stage 2 plan

| Field | Record |
| --- | --- |
| Date | 2026-11-27 |
| Lifecycle stage | Stage 2 — Plan, with Stage 1 discovery reconciliation first |
| Objective | Verify Stage 1, document gaps and produce the Stage 2 review package. |
| Original prompt | [Exact Plan brief](003-original-prompt.txt) |
| Codex interface | Codex desktop |
| Actual model and reasoning effort | Pending developer confirmation. The response used placeholder fields for both settings. |
| Recommendation | General-purpose coding model at medium effort for source comparison and structured planning. The developer described higher effort as useful for discovery and recommends varying effort by task. |
| Actual capabilities | Local Git and terminal inspection, source research, structured developer follow-up, multi-file Markdown editing and documentation verification. |
| Commit | Starting HEAD was `317937d1c29c66e67ca77fe8dbe72624dd9b9e7d`. This session records no new commit. |
| Supporting artifacts | Original prompt, linked discovery sources and repository documents. No screenshots or application test artifacts were produced. |

## Work and decisions

- Inspected `AGENTS.md`, `README.md`, `DEVELOPMENT_STATUS.md`, the full Stage 1 directory, existing evidence indexes, session drafts and historical prompt. Git history, tracked files, remotes and the initially clean working tree were checked. The only commit's title claimed Stage 1 discovery completion. Its tree contained the discovery outline with no findings documents.
- Created seven Stage 1 findings documents and updated its index. Compared spreadsheet what-if analysis, education management, timetable generation and workforce optimisation using primary documentation. An organiser search did not establish an authoritative deadline for the developer's workshop.
- Created all twelve required files under `docs/02-plan/`. Updated `AGENTS.md`, `README.md`, `DEVELOPMENT_STATUS.md` and the evidence indexes for models, capabilities, decisions, rubric mapping and sessions. Preserved the Plan prompt and added this record.
- Proposed one teacher-shortage workflow with one coverage horizon, a bounded first working slice, two explicit recovery actions and a keyless runnable release. Alternatives included the infrastructure failure demo, full timetable scheduling and solver-driven optimisation first. The school case follows the requested demonstration. Schedule details and optimisation remain subject to Design and priority review.
- Used the low end of the developer's provisional availability to model 80 hours after Plan, including 10 hours of contingency, conditional on having that time left. Preferred local Docker verification before any external publication. Defined provisional performance targets and accessibility checks for Design review.

## Developer follow-up

| Topic | Input received |
| --- | --- |
| Problem discovery | The developer described their work on school management and asset applications, and identified teacher unavailability and infrastructure failure as representative situations. Likely records include staff assignments, class timetables, departments, assets and resource availability. The developer explicitly described this as a problem hypothesis based on their experience and said that specific decision-makers, delays, losses and service disruptions have yet to be verified. |
| Demonstration data | Demo records should be anonymised or synthetic and estimates labelled. Public seed data remains entirely synthetic under the repository requirements. |
| Time and competition | The developer reported one month from workshop day, approximately 2–3 hours on weekdays and 5–6 on weekends, with 80–110 hours a provisional estimate. Calendar deadline and workshop materials remain pending. The developer reconfirmed the provisional lifecycle and rubric weights in the original brief. |
| Model discipline | The response contained placeholders for the interface, exact model and actual effort. The developer recommended varying effort with complexity. The interface is known from the workspace context. Model and effort remain pending. |

## Verification and open items

- `Get-FileHash` confirmed the copied prompt matches the attachment by SHA-256. `git status`, `git diff`, `git ls-files`, `git ls-tree`, `git log` and `rg` established the repository and change inventory.
- The first PowerShell link check stopped when a root-level link produced an empty parent path. A Python check using paths relative to each document resolved 134 relative file links across 32 Markdown files. It verified 34 unique requirements and criteria with matching matrix entries, 13 stories, 22 planned tests, seven discovery findings and twelve Plan documents. All requirement verification states remain unverified.
- `git diff --check` passed for tracked changes. Changed Markdown passed supplementary whitespace and common credential pattern checks. The working tree contained 21 new files and nine modified files, all documentation or prompt evidence.
- Application, browser and CI cases remain planned. No application test execution is claimed.
- Stage 2 is ready for review. Pending items are explicit Stage 2 approval, the official calendar and available hours, actual model and effort, a real workflow baseline if obtainable, and Design validation of the stack and simulation rules.
