# Nexus Engine algorithm

## Canonical input and validation

Validate schema and counts before graph construction. Resolve all entity IDs from the frozen input, check integrity by recomputing their declared hashes, and check strategy, rules, exact versions, units, limits and selected graph shape. Build sorted adjacency from typed active edges using a directed graph for topology and a separate residual network for capacity. Preserve edge and group IDs alongside adjacency to avoid losing parallel semantic edges. Determine a canonical topological order using minimum UUID when several nodes are ready. Cycles and allocation feedback are rejected as described in [dependency model](DEPENDENCY_MODEL.md).

## Complete workflow

~~~text
simulate(envelope):
    verify full envelope, expected engine build and canonical hashes
    original := validate and build frozen graph
    scenario := validate and normalise independent event set
    changed := copy original, apply scenario atomically, validate changed graph
    baseline := evaluate(original, reservations = empty)
    outcome := evaluate(changed, reservations = empty)
    impacts := diff baseline and outcome by entity UUID
    record direct event targets and trace actual changed predicates or capacity causes
    return canonical report with baseline, outcome, impacts and provenance

evaluate(state, reservations):
    build and validate ordered active graph
    downstream := multi-source reachability from threshold consumers, excluding those consumers
    in topological order, evaluate Boolean gates for ordinary vertices outside downstream
        and outside the consumer set
    evaluate each consumer's prerequisite gates using already computed providers
    partition suppliers and consumers by equal unit and horizon
    validate reservations and build one residual network per pool
    solve each residual network in canonical order
    set threshold consumer status from gates, demand and allocated quantity
    evaluate downstream Boolean nodes in topological order
    return deduplicated metrics, statuses, group evaluations and allocation ledger
~~~

Actual potentially affected nodes are the reachability closure from direct changes, expanded to the whole applicable allocation pool and its operational descendants if an allocation input changes. A shared qualified pool can reallocate capacity beyond a simple reachability search. Evaluate the bounded whole graph and calculate impact from actual value differences rather than relying on the candidate set to decide failure. Baseline and outcome use freshly built ledgers. Each recovery recomputes from the same immutable input plus the same shortage and only that candidate's effects.

## Residual allocation and explanations

For each pool, construct source → provider → consumer → sink. Arc capacities are remaining provider totals, remaining pair limits and remaining demand. Find a shortest augmenting path with BFS, exploring residual neighbours by canonical node type and UUID; visit each vertex once per BFS. Augment by the minimum residual edge capacity, update reverse arcs, and repeat until no path exists. The resulting integral max flow is deterministic for the fixed rule version. Use teaching-period integers and stable sorting for inputs, residual neighbours, warnings and output collections. Graph identifiers, then group and edge identifiers, break explanation ordering ties. This allocation maximises total covered periods. The ordering resolves ties without a priority guarantee between subjects.

For changed hard gates, record affected conditions and their changed upstream providers. For shortage or redistribution, attach demand, served and shortage deltas, provider eligibility and ledger constraints. Link actual event roots by changed gates, changed provider availability, or explicit pool-level capacity redistribution. Trace collapsed causal paths using actual changed conditions and typed allocation evidence. A pool-level ledger cause can replace a speculative graph path. Retain at most eight concise paths per impacted entity, flag truncation, and keep the binding rule or ledger reference and at least one relevant root. Avoid enumerating all paths in a large DAG. A direct entity can also carry upstream causal detail but is counted only once.

## Bounds and errors

For V graph nodes and E propagating edges, SCC/topology checks are O(V+E) before sorting and stable ready-queue operations. Canonical sorting costs O((V+E) log(V+E)); a pool with F flow vertices and A flow arcs has Edmonds–Karp worst case O(F·A²) and O(F+A) working storage. Non-worker output is bounded by graph, ledger and per-entity trace limits. For bounded tracing, traverse the actual evidence graph at most once per impacted entity, O(V·(V+E+A)) in the worst case. Check deadline during graph construction, trace traversal and each BFS/augmentation. No partial success output on timeout, bad topology, model overflow or a failed pool. Exceeded work yields `deadline_exceeded`; `non_convergent` is reserved for a future iterative rule policy. Use the exact engine version, snapshot and canonical scenario to reproduce material results.
