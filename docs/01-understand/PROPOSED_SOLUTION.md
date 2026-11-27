# Proposed solution

Model an organisation with typed entities and directed dependencies. In a fictional school, inspect teacher, classroom, class and service relationships. Record a hypothetical teacher shortage, then run that scenario against a preserved version of the model. Show lost teaching coverage, directly and indirectly affected records and the causal path for each displayed effect.

Evaluate two explicit recovery actions against the same shortage and rules. A candidate pair is reallocation of existing qualified capacity and addition of qualified substitute capacity. Compare coverage, remaining gaps and incremental cost over a shared period. Report which constraints prevented any candidate from recovering more service. Keep the original organisation data intact. The entire exercise should work without an AI key.

## Fit and scope

| Capability | Discovery disposition | How it addresses the decision |
| --- | --- | --- |
| Generic organisational entities and relationships | Essential with a small controlled set of supported types | Represents teachers, classes, rooms and services together and records which relationships carry operational effects. |
| Interactive dependency graph | Essential for inspection | Lets the reviewer follow a dependency and compare results with the relationships used by the model. A structured view should convey the same information. |
| Deterministic consequence simulation | Essential | Uses a fixed input and rules to calculate reproducible coverage after a manually specified resource change. |
| Explainable cascading impacts | Essential for the supported rules | Reports which classes or services are affected and traces each displayed effect to dependency or capacity evidence. An alternate provider can preserve coverage. |
| Recovery strategy comparison | Essential for two explicitly entered or predefined options | Tests reallocation and substitute capacity under the same assumptions. Shows incremental cost, residual gaps and infeasible actions. |
| Reverse simulation | Postpone until the forward model is verified and core release time is protected | Could search for changes that meet a stated target and budget. Search needs explicit allowed actions, feasibility checks and a bounded objective. |
| AI-assisted scenario interpretation | Optional and postponed | May reduce manual entry. An assistant can draft a validated proposal for human confirmation. The calculation and all essential workflows must run without an external AI API key. |

Include basic authenticated organisation access, immutable run inputs, saved run history, automated correctness and isolation checks, and a reproducible local release. The smallest compelling demonstration uses one fictional school, one shortage, one planning horizon and two comparable recovery options. Defer full timetabling, live integrations, autonomous actions and predictive risk scores.

This approach could help where reconciling dependencies is the bottleneck and the relevant input data are available. If an actual decision hinges on slot-level clashes, labour rules or scheduling negotiations, aggregate weekly coverage alone will give only a screening comparison. Use a practitioner walkthrough and independent fixture counts to check usefulness and correctness respectively.

Compare the proposal with the [documented alternatives](COMPETITOR_ANALYSIS.md) using the [discovery success measures](SUCCESS_CRITERIA.md).
