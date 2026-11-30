import hashlib
import json
from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass
from time import monotonic
from typing import Any

import networkx as nx

from app.core.settings import ENGINE_VERSION
from app.schemas.simulation import DependencyGroup, Entity, Relationship, Scenario, SnapshotContent


class EngineError(ValueError):
    def __init__(self, code: str, field: str, reason: str, ids: Iterable[str] = ()):
        super().__init__(reason)
        self.code = code
        self.field = field
        self.reason = reason
        self.ids = sorted(set(ids))[:25]


@dataclass(frozen=True)
class Budget:
    deadline: float

    def check(self) -> None:
        if monotonic() >= self.deadline:
            raise EngineError("deadline_exceeded", "budget_ms", "compute_budget_exhausted")


def digest(value: object) -> str:
    # The contract admits no floats and all object keys are ASCII.
    encoded = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest()


def canonical_content(snapshot: SnapshotContent) -> dict[str, Any]:
    data = snapshot.model_dump(mode="json")
    data["rule"]["recovery_catalog"].sort(key=lambda row: row["action_id"])
    for key in ("entities", "groups", "relationships", "entity_types", "relationship_types"):
        data[key].sort(key=lambda row: row["id"])
    for key, field in (("entities", "attributes"), ("groups", "requirements"), ("relationships", "attributes")):
        for record in data[key]:
            values = record[field]["qualifications"]
            record[field] = {} if values is None else {"qualifications": sorted(values)}
    return data


def canonical_scenario(scenario: Scenario) -> dict[str, Any]:
    targets = sorted(target for event in scenario.events for target in event.entity_ids)
    return {
        "schema_version": scenario.schema_version,
        "name": scenario.name,
        "events": [{"action": "set_unavailable", "entity_ids": [target]} for target in targets],
    }


def reject(field: str, reason: str, ids: Iterable[str] = ()) -> None:
    raise EngineError("invalid_input", field, reason, ids)


@dataclass(frozen=True)
class Graph:
    entities: dict[str, Entity]
    groups: dict[str, DependencyGroup]
    edges_by_group: dict[str, list[Relationship]]
    gates: dict[str, list[DependencyGroup]]
    thresholds: dict[str, DependencyGroup]
    order: list[str]
    downstream: set[str]


def build(snapshot: SnapshotContent, budget: Budget) -> Graph:
    if snapshot.engine_compatibility != ENGINE_VERSION:
        raise EngineError("version_mismatch", "engine_compatibility", "incompatible_engine")
    rule = snapshot.rule.model_dump(mode="json", exclude={"content_hash"})
    rule["recovery_catalog"].sort(key=lambda row: row["action_id"])
    if digest(rule) != snapshot.rule.content_hash:
        raise EngineError("unsupported_rule", "rule", "rule_hash_mismatch")
    catalogue = snapshot.rule.recovery_catalog
    if (snapshot.rule.version == "1.0" and catalogue) or len({offer.action_id for offer in catalogue}) != len(catalogue):
        reject("recovery_catalog", "invalid_catalogue")
    if any(offer.cost.currency != snapshot.currency for offer in catalogue):
        reject("recovery_catalog", "incompatible_currency")

    entity_types = {record.id: record for record in snapshot.entity_types}
    types = {record.id: record for record in snapshot.relationship_types}
    entities = {record.id: record for record in sorted(snapshot.entities, key=lambda row: row.id)}
    groups = {record.id: record for record in sorted(snapshot.groups, key=lambda row: row.id)}
    for name, records, indexed in (
        ("entities", snapshot.entities, entities), ("groups", snapshot.groups, groups),
        ("entity_types", snapshot.entity_types, entity_types), ("relationship_types", snapshot.relationship_types, types),
    ):
        if len(indexed) != len(records):
            reject(name, "duplicate_identifier")
    for records in (snapshot.entity_types, snapshot.relationship_types):
        if len({row.code for row in records}) != len(records):
            reject("types", "duplicate_type_code")

    for item in entities.values():
        budget.check()
        if item.type_id not in entity_types:
            reject("entity_type", "unknown_type", [item.id])
        capabilities = [item.capacity is not None, item.demand is not None]
        if sum(capabilities) > 1 or any(capabilities) != (item.unit is not None):
            reject("entity", "quantity_unit_mismatch", [item.id])
        if item.unit is not None and item.unit not in snapshot.rule.semantics.units:
            reject("unit", "unsupported_unit", [item.id])
        descriptor = entity_types[item.type_id].attribute_schema.get("qualifications")
        values = item.attributes.qualifications
        if ((values is not None and (descriptor is None or len(set(values)) != len(values)))
                or (descriptor is not None and descriptor.required and values is None)):
            reject("attributes", "invalid_qualifications", [item.id])

    gates: dict[str, list[DependencyGroup]] = defaultdict(list)
    thresholds: dict[str, DependencyGroup] = {}
    for group in groups.values():
        budget.check()
        target = group.dependent_id
        qualifications = group.requirements.qualifications
        if target not in entities:
            reject("groups", "unknown_dependent", [target])
        if group.semantics == "THRESHOLD":
            if target in thresholds or entities[target].demand is None:
                reject("groups", "invalid_threshold", [target])
            if qualifications is not None and len(set(qualifications)) != len(qualifications):
                reject("groups", "duplicate_qualification", [target])
            thresholds[target] = group
        elif qualifications is None:
            gates[target].append(group)
        else:
            reject("groups", "unexpected_qualifications", [target])

    topology = nx.DiGraph()
    topology.add_nodes_from(entities)
    edges_by_group: dict[str, list[Relationship]] = defaultdict(list)
    edge_ids, pairs, memberships, participants = set(), set(), set(), set(thresholds)
    for edge in sorted(snapshot.relationships, key=lambda row: row.id):
        budget.check()
        source, target = edge.provider_id, edge.dependent_id
        kind = types.get(edge.type_id)
        pair = (edge.type_id, source, target, edge.group_id)
        if (edge.id in edge_ids or pair in pairs or kind is None or source not in entities
                or target not in entities or source == target or edge.attributes.qualifications is not None):
            reject("relationships", "invalid_edge", [source, target])
        edge_ids.add(edge.id)
        pairs.add(pair)
        if kind.kind not in ("operational", "allocation"):
            if edge.group_id is not None or edge.pair_limit is not None:
                reject("relationships", "group_or_limit_on_context_edge", [source, target])
            continue
        group = groups.get(edge.group_id or "")
        membership = (edge.group_id, source)
        if group is None or group.dependent_id != target or membership in memberships:
            reject("relationships", "invalid_group_membership", [source, target])
        memberships.add(membership)
        if kind.kind == "allocation":
            supplier, consumer = entities[source], entities[target]
            if group.semantics != "THRESHOLD" or supplier.capacity is None or consumer.demand is None or supplier.unit != consumer.unit:
                reject("relationships", "invalid_allocation_edge", [source, target])
            if not set(group.requirements.qualifications or ()) <= set(supplier.attributes.qualifications or ()):
                reject("relationships", "ineligible_provider", [source, target])
            participants.add(source)
        elif group.semantics == "THRESHOLD" or edge.pair_limit is not None:
            reject("relationships", "invalid_operational_edge", [source, target])
        topology.add_edge(source, target)
        edges_by_group[group.id].append(edge)

    if set(edges_by_group) != set(groups):
        reject("groups", "empty_dependency_group")
    try:
        ordered = list(nx.lexicographical_topological_sort(topology))
    except nx.NetworkXUnfeasible:
        cyclic = [node for component in nx.strongly_connected_components(topology) if len(component) > 1 for node in component]
        raise EngineError("unsupported_cycle", "relationships", "active_cycle", cyclic) from None

    downstream: set[str] = set()
    queue = list(thresholds)
    for node in queue:
        budget.check()
        for target in topology.successors(node):
            if target in participants:
                raise EngineError("unsupported_allocation_feedback", "relationships", "consumer_reaches_participant", [node, target])
            if target not in downstream:
                downstream.add(target)
                queue.append(target)
    for edges in edges_by_group.values():
        edges.sort(key=lambda row: (row.provider_id, row.dependent_id, row.id))
    return Graph(entities, groups, edges_by_group, gates, thresholds, ordered, downstream)
