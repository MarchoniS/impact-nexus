# UI and UX design

Desktop-first workflow for synthetic-school operations, with usable secondary layouts on smaller screens. Use slate #0F172A for dark surfaces, teal #0D9488 for primary accents, indigo #6366F1 for selected graph context, emerald for improvement, amber for degradation and rose for loss or failure. Use tested lighter foreground tokens or dark text on filled accents. Check contrast on actual combinations. Use system typography, tabular numbers for coverage and costs, consistent spacing, and Lucide icons with labelled controls. The UI emphasises operational evidence and actions.

## Navigation and wireframes

Use Overview, Nexus Graph (Entities and Relationships subviews), Impact Studio and Simulation History as primary targets. Nexus Recovery and Nexus Compare are result subviews. Settings is a scoped organisation/account control integrated with the shell. Optimizer, Radar, Connect and Reports remain absent from navigation unless enabled after their approved scope. Account sign-out and tenant switching remain visible.

~~~text
Desktop shell      [organisation switch] [page title] ........ [account]
                   [left navigation]     [workspace]
Login / Register   [ImpactNexus] [email / password] [submit] [switch form]
Organisation       [workspaces] [open selected] [create name + submit]
Overview           [school and graph totals] [start scenario] [recent runs]
Entities           [type / search] [entity table] [edit form or detail]
Relationships      [scope filter] [provider → dependent table] [group editor]
Nexus Graph        [filters and legend] [canvas] [selected item inspector]
Impact Studio      [scenario form] [canvas and modes] [impact / evidence]
Results            [snapshot and run state] [coverage] [impacts and path]
Recovery compare   [baseline | shortage | reallocate | substitute] [cost/gaps]
History            [runs by latest] [status / scenario] [open result]
~~~

| Screen | Data, actions and reusable components | Loading, empty and error states | Accessibility and responsive behaviour |
| --- | --- | --- | --- |
| Login and registration | Email/password form, account creation, sign-in, auth feedback and form switch. | Disable duplicate submits; inline field errors and generic authentication failure. No blank credential defaults in public UI. | Proper labels, autocomplete and error summary with top focus. Single column at all widths. |
| Organisation selection | Scoped owned list, create and switch actions. Display empty workspace CTA. | List skeleton, first-workspace empty state, expired permission prompts selection reload. | Accessible list or buttons with named workspace, visible focus. Stack creation form under list on mobile. |
| Overview | Current organisation, graph counts and recent scoped runs. Links to graph and scenario. | Empty graph offers demo seed or entity creation as authorised. Retrieval error offers retry. | Headings and semantic summaries, no dense repeated stats. Stack cards and recent runs. |
| Entity management | Table, type search, state, capacity and unit, dynamic attribute editor. Create, edit and remove with dependency impact confirmation. | Empty type filter and graph distinguished. Loading skeleton; server validation and stale revision feedback preserve draft. | Label each field, accessible error summary and focus return after dialogs. Mobile uses stacked rows. |
| Relationship management | Directed endpoints, kind, group and eligibility. Create, inspect, edit and remove via form with constrained tenant choices. | Empty dependencies invite creation. Display invalid endpoints, units, cycles or dependent group removal reason before applying. | Keyboard picker, text direction and type, semantic table. Use stacked details and a dedicated form at small widths. |
| Nexus Graph | Typed nodes/edges, selected group/relationship, zoom, fit, legend and structured table view. | Loading graph indicator, first-node empty state, unsupported or inaccessible graph shows retry and table fallback. | Keyboard node inspection and alternative list/table for all actions, focus and meaningful names. Mobile defaults to structured view with optional canvas. |
| Impact Studio | Left draft editor, middle graph, right status and evidence. Confirm scenario validity and submit. | Pending/busy status, disabled duplicate execution, invalid state details and retry with safe idempotency behaviour. An empty valid draft explains required fields. | Accessible regions and labelled modes, live status politeness, preserve focus. Medium layout uses inspector drawer. Mobile tabs present form, graph/list and impact in task order. |
| Simulation results | Read immutable result with snapshot/rule context, metrics, impacted list, warnings and path inspector. | Pending and failed runs display state and safe error. Completed zero-impact run shows unchanged comparison. | Status text with icons, accessible table and text path. Narrow layout stacks cards above evidence. |
| Recovery comparison | Select two offered candidates and evaluate separately. Compare same-run baseline, shortage and feasible recoveries in coverage/shortage/cost table. | Show independent pending/failure, infeasible explanation, and an available retry. Incompatible bases do not display deltas. | Table headers and textual unit/currency, responsive stacked option panels, accessible summary with equivalent values. |
| Simulation history | Scope to active organisation, stable cursor order, status filter and open persisted result action. | Empty history offers first run. Fetched pages show progress, recoverable errors and clear pagination. | Semantic list or table, keyboard filters and status text. Mobile rows show date, scenario and status first. |

## Impact Studio inspection

Left panel offers the Manual scenario type, authorised target search, supported event configuration and Run. Optional AI uses a draft mode with explicit review and remains out of the core navigation. Centre graph supports baseline and outcome orientation, selected path highlighting and an impact filter. Use stable layered node positioning and tooltips for enhancement only. Right panel shows coverage, shortages, affected entities, direct/indirect categories, recoveries, cost, assumptions and warnings. Changing a selected entity focuses its evidence heading when initiated from the list while preserving the graph zoom. Selecting an impact shows before/after measures, rule/group, triggering event, eligibility or pool ledger evidence and the causal path as a readable list. A user can follow any linked entity through the graph or table.

Node styles distinguish running (check), degraded (warning), unavailable (stop), direct change (target badge), indirect change (path badge), redundant preserved (shield label when inspected), and selection (focus ring). Use text labels or patterns alongside colour. A propagating edge arrow always points provider to dependent. Plot discrete evaluation order. Only the Should replay animates these steps, with a stop control and reduced-motion fallback. It does not imply elapsed time.

Use Inertia forms, common disclosure/dialog patterns, a scannable page header, announced async status, accessible focus management and reduced motion. The acceptance path tests keyboard, contrast and structured graph equivalence against Plan T13. This document contains layout wireframes and interaction states, not generated screenshots or an application preview.
