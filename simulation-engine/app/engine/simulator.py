from collections import defaultdict, deque
from dataclasses import dataclass
from time import monotonic
from typing import Any

import networkx as nx

from app.core.settings import ENGINE_VERSION
from app.engine.allocation import allocate
from app.engine.graph import Budget, EngineError, Graph, build, canonical_content, canonical_scenario, digest, reject
from app.schemas.simulation import (
    Allocation, Cause, Consequence, Constraint, EntityMetric, Evaluation, Execution, GraphRequest, GraphResult,
    Impact, Metrics, Notice, Pool, ProviderUsage, Ratio, Relationship, Segment, SimRequest, SimResult, State,
)


@dataclass(frozen=True)
class EvaluationRun:
    metrics: Metrics
    entities: dict[str, EntityMetric]
    groups: dict[str, Evaluation]
    effective: dict[str, int]


def ratio(numerator: int, denominator: int) -> Ratio | None:
    return Ratio(numerator=numerator, denominator=denominator) if denominator else None


def evaluate(graph: Graph, unavailable: set[str], budget: Budget,
             reservations: dict[tuple[str, str], int] | None = None) -> EvaluationRun:
    states: dict[str, State] = {}
    evaluations: dict[str, Evaluation] = {}

    def hard_gates(node: str) -> bool:
        budget.check()
        satisfied = True
        for group in graph.gates.get(node, ()):
            providers = [edge.provider_id for edge in graph.edges_by_group[group.id]]
            matching = [provider for provider in providers if states[provider] == "running"]
            met = len(matching) == len(providers) if group.semantics == "ALL" else bool(matching)
            evaluations[group.id] = Evaluation(group_id=group.id, satisfied=met, provider_ids=providers,
                                               matching_provider_ids=matching, allocated=None, required=None)
            satisfied = met and satisfied
        return satisfied and graph.entities[node].state == "running" and node not in unavailable

    for node in graph.order:
        if node not in graph.thresholds and node not in graph.downstream:
            states[node] = "running" if hard_gates(node) else "unavailable"
    eligible_consumers = {node: hard_gates(node) for node in graph.thresholds}
    supplies_by_unit: dict[str, dict[str, int]] = defaultdict(dict)
    demands_by_unit: dict[str, dict[str, int]] = defaultdict(dict)
    effective = {}
    for node, row in graph.entities.items():
        budget.check()
        if row.unit is not None and row.capacity is not None:
            available = row.capacity if states.get(node) == "running" else 0
            supplies_by_unit[row.unit][node] = effective[node] = available
        if row.unit is not None and row.demand is not None:
            demands_by_unit[row.unit][node] = row.demand

    allocations: list[Allocation] = []
    pools: list[Pool] = []
    served: dict[str, int] = defaultdict(int)
    for unit in sorted(supplies_by_unit.keys() | demands_by_unit.keys()):
        supplies, demands = supplies_by_unit[unit], demands_by_unit[unit]
        edges = [
            edge for node, group in graph.thresholds.items() if node in demands
            for edge in graph.edges_by_group[group.id]
        ]
        ledger = allocate(unit, supplies, {node: d if eligible_consumers.get(node) else 0 for node, d in demands.items()},
                          edges, budget, reservations)
        allocations.extend(ledger)
        used: dict[str, int] = defaultdict(int)
        for row in ledger:
            served[row.dependent_id] += row.quantity
            used[row.provider_id] += row.quantity
        total_demand, total_served = sum(demands.values()), sum(used.values())
        pools.append(Pool(unit=unit, horizon_days=7, demand=total_demand, served=total_served,
                          uncovered=total_demand - total_served, covered_ratio=ratio(total_served, total_demand),
                          provider_usage=[ProviderUsage(provider_id=node, available=available,
                                                        allocated=used[node], ratio=ratio(used[node], available))
                                          for node, available in sorted(supplies.items())]))

    for node, group in graph.thresholds.items():
        demand = graph.entities[node].demand
        if demand is None:
            reject("groups", "invalid_threshold", [node])
        received = served[node]
        met = eligible_consumers[node] and received >= demand
        states[node] = "running" if met else "degraded" if received > 0 else "unavailable"
        providers = [edge.provider_id for edge in graph.edges_by_group[group.id]]
        evaluations[group.id] = Evaluation(
            group_id=group.id, satisfied=met, provider_ids=providers,
            matching_provider_ids=[provider for provider in providers if states[provider] == "running"],
            allocated=received, required=demand,
        )
    for node in graph.order:
        if node in graph.downstream:
            states[node] = "running" if hard_gates(node) else "unavailable"

    # Non-allocating capacity nodes may be downstream of consumers. Their
    # reported availability must use final states, after downstream gates.
    for index, pool_metrics in enumerate(pools):
        usage = []
        for provider in pool_metrics.provider_usage:
            node = provider.provider_id
            capacity = graph.entities[node].capacity
            available = capacity if states[node] == "running" and capacity is not None else 0
            effective[node] = available
            usage.append(provider.model_copy(update={"available": available, "ratio": ratio(provider.allocated, available)}))
        pools[index] = pool_metrics.model_copy(update={"provider_usage": usage})

    entities = {}
    violations = []
    for node, row in sorted(graph.entities.items()):
        budget.check()
        demand = row.demand
        received = served[node] if demand is not None else None
        shortage = demand - received if demand is not None and received is not None else None
        entities[node] = EntityMetric(entity_id=node, state=states[node], demand=demand,
                                      served=received, shortage=shortage, unit=row.unit)
        if shortage:
            group = graph.thresholds.get(node)
            violations.append(Constraint(code="blocked" if not eligible_consumers.get(node, True) else "uncovered",
                                         entity_ids=[node], group_id=group.id if group else None,
                                         attributes={"shortage": shortage}))
    return EvaluationRun(
        Metrics(pools=pools, entities=list(entities.values()), dependency_evaluations=[evaluations[key] for key in sorted(evaluations)],
                allocations=allocations, constraint_violations=violations),
        entities, evaluations, effective,
    )


def explain(graph: Graph, baseline: EvaluationRun, outcome: EvaluationRun, targets: list[str], budget: Budget) -> tuple[list[Impact], list[Impact]]:
    refs = {node: f"{ordinal}:{node}" for ordinal, node in enumerate(targets, 1)}
    causes: dict[str, list[Cause]] = defaultdict(list)
    incoming: dict[str, list[Relationship]] = defaultdict(list)
    pool = nx.Graph()
    for target in targets:
        causes[target].append(Cause(kind="intrinsic", group_id=None, provider_ids=[], evidence_refs=[]))

    for group_id, group in sorted(graph.groups.items()):
        budget.check()
        old, new = baseline.groups[group_id], outcome.groups[group_id]
        edges = graph.edges_by_group[group_id]
        node = group.dependent_id
        if group.semantics == "THRESHOLD":
            pool.add_edges_from((edge.provider_id, node) for edge in edges if edge.pair_limit != 0)
            if old.allocated != new.allocated or old.satisfied != new.satisfied:
                incoming[node].extend(edge for edge in edges if edge.pair_limit != 0
                                      and baseline.effective.get(edge.provider_id) != outcome.effective.get(edge.provider_id))
                causes[node].append(Cause(kind="shared_pool", group_id=group_id,
                                          provider_ids=new.matching_provider_ids,
                                          evidence_refs=[f"group:{group_id}", f"pool:{outcome.entities[node].unit}"]))
        elif old.satisfied != new.satisfied:
            changed = set(old.matching_provider_ids) ^ set(new.matching_provider_ids)
            incoming[node].extend(edge for edge in edges if edge.provider_id in changed)
            causes[node].append(Cause(kind="hard_gate", group_id=group_id, provider_ids=sorted(changed),
                                      evidence_refs=[f"group:{group_id}"]))

    components = {node: tuple(sorted(component))
                  for component in nx.connected_components(pool) for node in component}
    changed_inputs = {
        node for node in components
        if baseline.effective.get(node) != outcome.effective.get(node)
        or (node in graph.thresholds and (
            node in refs or any(baseline.groups[g.id].satisfied != outcome.groups[g.id].satisfied
                                for g in graph.gates.get(node, ()))
        ))
    }
    root_cache: dict[str, set[str]] = {}

    def provenance(node: str, allow_pool: bool = True) -> tuple[set[str], list[list[Segment]], bool]:
        found = set()
        paths = []
        visited = {node}
        queue = deque([(node, [])])
        truncated = False
        while queue:
            budget.check()
            current, path = queue.popleft()
            if current in refs:
                found.add(refs[current])
                if path:
                    if len(paths) < 8:
                        paths.append(path)
                    else:
                        truncated = True
            for edge in sorted(incoming[current], key=lambda row: (row.provider_id, row.id)):
                upstream = edge.provider_id
                if upstream in visited:
                    continue
                visited.add(upstream)
                queue.append((upstream, [Segment(from_entity_id=upstream, to_entity_id=current, relationship_id=edge.id), *path]))
            if allow_pool and current in pool and any(c.kind == "shared_pool" for c in causes[current]):
                for participant in components[current]:
                    if participant in changed_inputs:
                        if participant not in root_cache:
                            root_cache[participant] = provenance(participant, allow_pool=False)[0]
                        found.update(root_cache[participant])
        return found, paths, truncated

    direct, indirect = [], []
    for node, before in baseline.entities.items():
        budget.check()
        after = outcome.entities[node]
        if node not in refs and before == after:
            continue
        roots, paths, truncated = provenance(node)
        impact = Impact(entity_id=node, before=before, after=after, event_refs=sorted(roots), causes=causes[node],
                        consequence=Consequence(state_change=before.state != after.state,
                            served_delta=after.served - before.served if after.served is not None and before.served is not None else None,
                            shortage_delta=after.shortage - before.shortage if after.shortage is not None and before.shortage is not None else None,
                            unit=after.unit),
                        paths=paths, paths_truncated=truncated)
        (direct if node in refs else indirect).append(impact)
    return direct, indirect


def validated_graph(request: GraphRequest, budget: Budget) -> Graph:
    if request.expected_engine_version != ENGINE_VERSION:
        raise EngineError("version_mismatch", "expected_engine_version", "incompatible_engine")
    if digest(canonical_content(request.snapshot.content)) != request.snapshot.content_hash:
        reject("content_hash", "snapshot_hash_mismatch")
    return build(request.snapshot.content, budget)


def validate_graph(request: GraphRequest, budget: Budget) -> GraphResult:
    validated_graph(request, budget)
    return GraphResult(content_hash=request.snapshot.content_hash, warnings=[])


def validated_targets(request: SimRequest, graph: Graph) -> list[str]:
    scenario = canonical_scenario(request.scenario)
    targets = [event["entity_ids"][0] for event in scenario["events"]]
    if len(set(targets)) != len(targets):
        reject("scenario", "duplicate_target")
    for target in targets:
        if target not in graph.entities or graph.entities[target].state != "running":
            reject("scenario", "unavailable_or_unknown_target", [target])
    return targets


def simulation_basis(request: SimRequest) -> dict[str, Any]:
    return {"engine_version": ENGINE_VERSION, "snapshot_hash": request.snapshot.content_hash,
            "scenario": canonical_scenario(request.scenario)}


def make_result(request: SimRequest, graph: Graph, original: EvaluationRun, modified: EvaluationRun,
                targets: list[str], start: float, budget: Budget) -> SimResult:
    direct, indirect = explain(graph, original, modified, targets, budget)
    material: dict[str, Any] = {
        "schema_version": "1.0", "engine_version": ENGINE_VERSION, "status": "completed",
        "input_hash": request.input_hash, "baseline": original.metrics, "outcome": modified.metrics,
        "direct_impacts": direct, "indirect_impacts": indirect,
        "assumptions": [Notice(code="weekly-aggregate", entity_ids=[], message_key="aggregate-periods")],
        "warnings": [],
    }
    result = SimResult(
        **material, result_hash="0" * 64, run_id=request.run_id, snapshot_id=request.snapshot.snapshot_id,
        recovery_alternatives=[], execution=Execution(request_id=request.request_id, duration_ms=int((monotonic() - start) * 1000)),
    )
    hashed = result.model_dump(mode="json", exclude={"result_hash", "run_id", "snapshot_id", "recovery_alternatives", "execution"})
    budget.check()
    return result.model_copy(update={"result_hash": digest(hashed)})


def simulate(request: SimRequest, budget: Budget) -> SimResult:
    start = monotonic()
    graph = validated_graph(request, budget)
    targets = validated_targets(request, graph)
    if digest(simulation_basis(request)) != request.input_hash:
        reject("input_hash", "submission_hash_mismatch")
    return make_result(request, graph, evaluate(graph, set(), budget), evaluate(graph, set(targets), budget),
                       targets, start, budget)
