from dataclasses import replace
from time import monotonic

from app.engine.allocation import ReservationConflict
from app.engine.graph import Budget, digest, reject
from app.engine.simulator import evaluate, make_result, simulation_basis, validated_graph, validated_targets
from app.schemas.simulation import (
    ActivateStandby, RecoveryEvaluation, RecoveryRequest, RecoveryViolation,
)


def recover(request: RecoveryRequest, budget: Budget) -> RecoveryEvaluation:
    start = monotonic()
    graph = validated_graph(request, budget)
    targets = validated_targets(request, graph)
    actions = sorted(request.actions, key=lambda action: action.action_id)
    fingerprint = simulation_basis(request) | {
        "actions": [action.model_dump(mode="json") for action in actions],
        "budget_minor": request.budget_minor,
    }
    if digest(fingerprint) != request.input_hash:
        reject("input_hash", "submission_hash_mismatch")

    envelope = {"candidate_id": request.candidate_id, "input_hash": request.input_hash,
                "currency": request.snapshot.content.currency, "warnings": []}
    catalogue = {offer.action_id: offer for offer in request.snapshot.content.rule.recovery_catalog}
    eligible_standbys = {
        edge.provider_id
        for group in graph.thresholds.values()
        for edge in graph.edges_by_group[group.id]
        if edge.pair_limit != 0
    }
    entities = graph.entities.copy()
    activated: set[str] = set()
    seen: set[str] = set()
    reservations: dict[tuple[str, str], int] = {}
    cost = 0
    for action in actions:
        budget.check()
        offer = catalogue.get(action.action_id)
        dependent = None if isinstance(action, ActivateStandby) else action.dependent_id
        if (offer is None or offer.action != action.action or offer.provider_id != action.provider_id
                or offer.dependent_id != dependent or not offer.min_quantity <= action.quantity <= offer.max_quantity):
            return infeasible(envelope, RecoveryViolation(code="invalid_offer", entity_ids=[]))
        if action.action_id in seen:
            return infeasible(envelope, RecoveryViolation(code="duplicate_action", entity_ids=[]))
        seen.add(action.action_id)
        cost += offer.cost.fixed_minor + offer.cost.per_period_minor * action.quantity
        if dependent is not None:
            pair = (action.provider_id, dependent)
            reservations[pair] = reservations.get(pair, 0) + action.quantity
        else:
            provider = graph.entities.get(action.provider_id)
            if (provider is None or provider.state != "unavailable" or provider.capacity is None
                    or action.quantity > provider.capacity or action.provider_id in activated
                    or action.provider_id not in eligible_standbys):
                ids = [provider.id] if provider is not None else []
                return infeasible(envelope, RecoveryViolation(code="invalid_standby", entity_ids=ids))
            activated.add(provider.id)
            entities[provider.id] = provider.model_copy(update={"state": "running", "capacity": action.quantity})

    if request.budget_minor is not None and cost > request.budget_minor:
        return infeasible(envelope, RecoveryViolation(code="budget_exceeded", entity_ids=[]), cost)

    for provider, dependent in reservations:
        if provider not in graph.entities or dependent not in graph.thresholds:
            return infeasible(envelope, RecoveryViolation(code="ineligible_pair", entity_ids=[]), cost)

    original = evaluate(graph, set(), budget)
    shortage = evaluate(graph, set(targets), budget)
    for provider, dependent in reservations:
        if shortage.entities[provider].state != "running":
            return infeasible(envelope, RecoveryViolation(code="provider_capacity", entity_ids=[provider, dependent]), cost)
    try:
        recovered = evaluate(replace(graph, entities=entities), set(targets), budget, reservations)
    except ReservationConflict as conflict:
        return infeasible(envelope, RecoveryViolation(code=conflict.code,
                          entity_ids=[conflict.provider, conflict.dependent]), cost)
    for provider in sorted(activated):
        if recovered.entities[provider].state != "running":
            return infeasible(envelope, RecoveryViolation(code="standby_blocked", entity_ids=[provider]), cost)

    roots = sorted(set(targets) | activated | {dependent for _, dependent in reservations})
    result = make_result(request, graph, original, recovered, roots, start, budget)
    return RecoveryEvaluation(**envelope, feasibility="feasible", cost_minor=cost, violations=[], evaluation=result)


def infeasible(envelope: dict, violation: RecoveryViolation, cost: int | None = None) -> RecoveryEvaluation:
    return RecoveryEvaluation(**envelope, feasibility="infeasible", cost_minor=cost,
                              violations=[violation], evaluation=None)
