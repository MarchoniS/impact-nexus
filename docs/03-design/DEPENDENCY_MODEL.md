# Directed dependency model

Provider → dependent is always the operational direction. Teacher → Class → Academic Service is the school example. Nodes retain intrinsic state and independent computed state. Group identity belongs to its dependent. Relationships reference explicit group and type, and imported or edited records pass tenant, type, unit and topology validation before capture.

| Relationship category | Semantics |
| --- | --- |
| Operational | Directed Boolean gate with ALL or ANY group. An edge states a rule condition, not automatic failure on traversal. |
| Resource allocation | Provider can supply the dependent's THRESHOLD group using one unit and horizon. An edge has a confirmed eligibility predicate and optional integer transfer cap. |
| Administrative | Reporting, assignment or ownership context. |
| Containment | Located-in or part-of context. A room constrains teaching only through a separate operational edge. |
| Financial | Cost association or budget context. Never an operational gate. |

Hard gates are the conjunction of each dependent's operational groups. Each group has at least one edge. A provider satisfies a hard gate when **running**. Degraded providers may still supply recorded partial service metrics but do not satisfy another node's full-availability gate. Multiple graph edges from a shared provider do not create capacity. Strength comes from explicit hard, soft, or capacity contribution semantics rather than an untyped weight. Duplicated provider/target/group edges, self-loops in propagating relationships, unknown qualifications (where required), mixed-unit groups and foreign endpoints are invalid. If an optional relationship edit empties a hard group, reject it instead of quietly removing the rule.

## Separating allocation from propagation

MVP permits at most one THRESHOLD group per dependent. A supply node and demand node cannot be the same entity. An allocation consumer may feed downstream **operational** services, but a path from an allocation consumer to another allocator participant (supplier or consumer) across propagating edges is unsupported. This excludes feedback and cross-stage reallocation. The engine can therefore prove prerequisites of every allocation participant before one shared solve, and propagate full or partial service afterwards. Reject graphs that violate the constraint at publish/capture and recheck after topology changes. Distinct pools are separated by unit and horizon. No unit conversion or slot schedule inference.

Analyse the active propagating graph for strongly connected components. Any SCC of size greater than one, or a propagating self-loop, yields `unsupported_cycle` before calculation with sorted involved IDs. Apply this check before the allocation-feedback check. Use one multi-source traversal from threshold consumers to detect feedback. Active describes an included operational or allocation edge, regardless of provider state. Administrative, containment and financial cycles do not count. Fixed-point iteration is deferred. If later introduced it requires a proven convergence policy or a bounded non-convergence error with no success payload.

See [rule semantics](RULE_SEMANTICS.md), [algorithm](SIMULATION_ALGORITHM.md) and [fixture variants](DEMO_DATA_DESIGN.md).
