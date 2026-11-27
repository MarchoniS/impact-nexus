# User discovery

| Evidence | Status | Source |
| --- | --- | --- |
| Developer built school management and institutional asset systems, with Laravel experience | Self-reported technical background | [Initiation brief](../../evidence/sessions/001-original-prompt.txt) and [follow-up](../../evidence/sessions/003-stage-2-plan.md#developer-follow-up) |
| Record management and reasoning about operational changes are different tasks | Developer’s motivation from their implementation experience | [Follow-up](../../evidence/sessions/003-stage-2-plan.md#developer-follow-up) |
| Teacher unavailability and critical infrastructure failure | Developer-supplied representative scenarios for exploring the problem hypothesis | [Follow-up](../../evidence/sessions/003-stage-2-plan.md#developer-follow-up) |
| Project identity, preferred stack and keyless core | Confirmed developer decisions | [Human decisions](../../evidence/HUMAN_DECISIONS.md) |
| Approximate 80–110 hours over four weeks | Developer estimate based on weekday and weekend availability | [Feasibility](FEASIBILITY.md) |
| Specific incident, staff workflow, effort, frequency, losses and service disruption | Unknown | Open validation items |

## Candidate users to validate

| Role hypothesis | Candidate decision | Interview check |
| --- | --- | --- |
| School administrator | Approve a coverage plan and understand its cost | Who makes the decision and what evidence do they need? |
| Timetable or resource coordinator | Identify uncovered teaching periods and qualified substitutes | Who reconciles the timetable, constraints and availability? |
| Institutional operations coordinator | Trace an unavailable asset to dependent activities | Would a firsthand asset incident offer a clearer workflow and baseline? |

## Representative workflow and its limits

1. A teacher becomes unavailable. Someone responsible for coverage checks staff assignments and timetables to identify scheduled teaching that could be affected.
2. The coordinator may consult departmental records and current availability to identify qualified alternatives. For an asset outage, asset inventories and dependencies are candidate inputs.
3. The administrator compares the expected coverage and cost of feasible responses. A spreadsheet, scheduling tool or discussion could support the decision. The tool actually used, handoffs and rework are unknown.

This sequence is inferred from the reported systems and examples. The developer confirmed that no individual incident, specific decision-maker, delay, financial loss or service disruption has been verified. An anonymised walkthrough with a practitioner would establish the actual decision, roles, records consulted, timing and evidence behind any estimate. Use synthetic records in public demonstrations.
