import copy
import json
from time import monotonic
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.core.settings import ENGINE_VERSION, Settings, get_settings
from app.engine.graph import Budget, EngineError, canonical_content, canonical_scenario, digest
from app.engine.recovery import recover
from app.engine.simulator import simulate
from app.main import app
from app.schemas.simulation import RecoveryRequest, Scenario, SimRequest, SnapshotContent


def uid(value: int) -> str:
    return str(UUID(int=value))


def shortage() -> dict:
    rule = {"code": "education", "version": "1.0",
            "semantics": {"operators": ["ALL", "ANY", "THRESHOLD"], "units": ["periods-per-week"], "events": ["set_unavailable"]},
            "recovery_catalog": []}
    return {
        "schema_version": "1.0", "graph_revision": 1, "org_id": uid(999),
        "engine_compatibility": ENGINE_VERSION, "horizon_days": 7, "currency": "INR",
        "rule": {**rule, "content_hash": digest(rule)},
        "entity_types": [{"id": uid(100), "code": "teacher", "attribute_schema": {"qualifications": {"type": "codes", "required": True}}},
                         {"id": uid(101), "code": "class", "attribute_schema": {}}],
        "relationship_types": [{"id": uid(102), "code": "supply", "kind": "allocation", "attribute_schema": {}},
                               {"id": uid(103), "code": "requires", "kind": "operational", "attribute_schema": {}}],
        "entities": [entity(1, 15), entity(2, 15), entity(3, 10), entity(10, demand=12), entity(11, demand=18),
                     entity(20), entity(21), entity(22), entity(23)],
        "groups": [group(30, 10, "THRESHOLD"), group(31, 11, "THRESHOLD"), group(32, 20, "ALL"),
                   group(33, 23, "ANY"), group(34, 22, "ALL")],
        "relationships": [edge(40, 1, 10, 30), edge(41, 2, 10, 30), edge(42, 2, 11, 31), edge(43, 3, 11, 31),
                          edge(44, 10, 20, 32, False), edge(45, 11, 20, 32, False),
                          edge(46, 21, 23, 33, False), edge(47, 20, 23, 33, False), edge(48, 21, 22, 34, False)],
    }


def entity(n: int, capacity: int | None = None, demand: int | None = None) -> dict:
    return {"id": uid(n), "type_id": uid(100 if capacity is not None else 101), "state": "running", "criticality": 1,
            "capacity": capacity, "demand": demand,
            "unit": "periods-per-week" if capacity is not None or demand is not None else None,
            "attributes": {"qualifications": ["maths"]} if capacity is not None else {}}


def group(n: int, dependent: int, semantics: str) -> dict:
    return {"id": uid(n), "dependent_id": uid(dependent), "semantics": semantics,
            "requirements": {"qualifications": ["maths"]} if semantics == "THRESHOLD" else {}}


def edge(n: int, provider: int, dependent: int, group_id: int, allocation: bool = True) -> dict:
    return {"id": uid(n), "type_id": uid(102 if allocation else 103), "provider_id": uid(provider),
            "dependent_id": uid(dependent), "group_id": uid(group_id), "pair_limit": None, "attributes": {}}


def submission(graph: dict, targets: tuple[int, ...] = (1,)) -> dict:
    content_hash = digest(canonical_content(SnapshotContent.model_validate_json(json.dumps(graph))))
    scenario = {"schema_version": "1.0", "name": "School shortage",
                "events": [{"action": "set_unavailable", "entity_ids": [uid(target) for target in targets]}]}
    return {"schema_version": "1.0", "request_id": str(uuid4()), "expected_engine_version": ENGINE_VERSION,
            "budget_ms": 3000, "run_id": str(uuid4()), "snapshot": {"snapshot_id": str(uuid4()), "content_hash": content_hash, "content": graph},
            "scenario": scenario, "input_hash": digest({"engine_version": ENGINE_VERSION, "snapshot_hash": content_hash,
                                                       "scenario": canonical_scenario(Scenario.model_validate(scenario))})}


def run(payload: dict):
    return simulate(SimRequest.model_validate_json(json.dumps(payload)), Budget(monotonic() + 3))


def test_teacher_shortage_conserves_shared_capacity_and_explains_real_paths():
    payload = submission(shortage())
    original = copy.deepcopy(payload)
    result = run(payload)
    baseline, outcome = result.baseline.pools[0], result.outcome.pools[0]
    assert (baseline.demand, baseline.served, baseline.uncovered) == (30, 30, 0)
    assert (outcome.demand, outcome.served, outcome.uncovered) == (30, 25, 5)
    assert outcome.covered_ratio is not None
    assert round(100 * outcome.covered_ratio.numerator / outcome.covered_ratio.denominator, 4) == 83.3333
    used = {entry.provider_id: entry for entry in outcome.provider_usage}
    assert used[uid(2)].allocated == 15
    assert used[uid(1)].available == 0 and used[uid(1)].ratio is None
    assert {row.entity_id for row in result.direct_impacts} == {uid(1)}
    consequences = {row.entity_id: row for row in result.indirect_impacts}
    assert consequences[uid(11)].after.shortage == 5
    assert consequences[uid(20)].after.state == "unavailable"
    assert consequences[uid(11)].event_refs == [f"1:{uid(1)}"]
    assert consequences[uid(20)].event_refs == [f"1:{uid(1)}"]
    assert uid(23) not in consequences
    assert payload == original


def test_redundant_backup_keeps_service_running_and_all_stops_dependent():
    result = run(submission(shortage(), (21,)))
    states = {row.entity_id: row.state for row in result.outcome.entities}
    assert states[uid(23)] == "running"
    assert states[uid(22)] == "unavailable"
    assert result.indirect_impacts[0].paths[0][0].relationship_id == uid(48)


def test_residual_path_moves_an_earlier_assignment_to_cover_both_classes():
    graph = shortage()
    graph["entities"][0]["capacity"] = 0
    graph["entities"][1]["capacity"] = 1
    graph["entities"][2]["capacity"] = 1
    graph["entities"][3]["demand"] = graph["entities"][4]["demand"] = 1
    graph["relationships"][3] = edge(43, 3, 10, 30)
    result = run(submission(graph))
    assert result.outcome.pools[0].served == 2
    assert {(row.provider_id, row.dependent_id) for row in result.outcome.allocations} == {
        (uid(2), uid(11)), (uid(3), uid(10)),
    }


def test_existing_shortage_and_zero_demand_are_reported_in_baseline():
    graph = shortage()
    graph["entities"][0]["capacity"] = 0
    result = run(submission(graph))
    assert result.baseline.pools[0].uncovered == result.outcome.pools[0].uncovered == 5
    assert not result.indirect_impacts
    graph = shortage()
    graph["entities"][3]["demand"] = graph["entities"][4]["demand"] = 0
    result = run(submission(graph))
    assert result.outcome.pools[0].covered_ratio is None


@pytest.mark.parametrize("case,code", [("qualification", "invalid_input"), ("units", "invalid_input"),
                                        ("cycle", "unsupported_cycle"), ("feedback", "unsupported_allocation_feedback")])
def test_invalid_graphs(case, code):
    graph = shortage()
    if case == "qualification":
        graph["entities"][1]["attributes"]["qualifications"] = ["science"]
    elif case == "units":
        graph["entities"][1]["unit"] = "hours"
    elif case == "cycle":
        graph["groups"].append(group(60, 2, "ALL"))
        graph["relationships"].append(edge(61, 20, 2, 60, False))
    else:
        graph["groups"].append(group(60, 11, "ALL"))
        graph["relationships"].append(edge(61, 10, 11, 60, False))
    with pytest.raises(EngineError) as error:
        run(submission(graph))
    assert error.value.code == code


def test_deterministic_reordered_graph_and_scenario():
    graph = shortage()
    first = run(submission(graph, (1, 21)))
    for key in ("entities", "relationships", "groups", "entity_types", "relationship_types"):
        graph[key].reverse()
    second = run(submission(graph, (21, 1)))
    assert first.result_hash == second.result_hash
    assert first.execution.request_id != second.execution.request_id


def test_bad_hash_or_duplicate_event_is_rejected():
    payload = submission(shortage(), (1, 1))
    with pytest.raises(EngineError, match="duplicate_target"):
        run(payload)
    payload = submission(shortage())
    payload["snapshot"]["content_hash"] = "0" * 64
    with pytest.raises(EngineError, match="snapshot_hash_mismatch"):
        run(payload)


def test_api_authentication_limits_contracts_and_result(monkeypatch: pytest.MonkeyPatch):
    token = "simulation-test-only-secret-00000000"
    headers = {"Authorization": f"Bearer {token}"}
    app.dependency_overrides[get_settings] = lambda: Settings(token=SecretStr(token))
    try:
        with TestClient(app) as client:
            payload = submission(shortage())
            assert client.post("/v1/simulate", json=payload).status_code == 401
            assert client.post("/v1/simulate", content=b"text", headers=headers).status_code == 415
            assert client.post("/v1/simulate", content=b"0" * 1_048_577,
                               headers={**headers, "content-type": "application/json"}).status_code == 413
            duplicate = client.post("/v1/simulate", content=b'{"a":1,"a":2}', headers={**headers, "content-type": "application/json"})
            assert duplicate.status_code == 400
            graph_only = {key: value for key, value in payload.items() if key not in ("run_id", "scenario", "input_hash")}
            response = client.post("/v1/validate-graph", json=graph_only, headers=headers)
            assert response.json()["content_hash"] == payload["snapshot"]["content_hash"]
            response = client.post("/v1/simulate", json=payload, headers=headers)
            assert response.status_code == 200
            assert response.json()["outcome"]["pools"][0]["served"] == 25
            mismatch = client.post("/v1/simulate", json={**payload, "expected_engine_version": "incompatible"}, headers=headers)
            assert mismatch.status_code == 409
            assert mismatch.json()["code"] == "version_mismatch"
            with monkeypatch.context() as clock:
                clock.setattr("app.api.simulation.monotonic", lambda: monotonic() - 10)
                expired = client.post("/v1/simulate", json=payload, headers=headers)
            assert expired.status_code == 504
            assert expired.json()["code"] == "deadline_exceeded" and expired.json()["retryable"] is True
            payload["scenario"]["events"][0]["action"] = "increase_capacity"
            assert client.post("/v1/simulate", json=payload, headers=headers).status_code == 422
    finally:
        app.dependency_overrides.clear()

def recovery_submission(*, budget: int | None = None, action_numbers: tuple[int, ...] = (801,)) -> dict:
    graph = shortage()
    capacities = {uid(1): 6, uid(2): 4, uid(3): 3}
    demands = {uid(10): 6, uid(11): 4}
    for row in graph["entities"]:
        if row["id"] in capacities:
            row["capacity"] = capacities[row["id"]]
        if row["id"] in demands:
            row["demand"] = demands[row["id"]]
    standby = entity(4, 3)
    standby["state"] = "unavailable"
    graph["entities"].append(standby)
    graph["relationships"].append(edge(49, 4, 10, 30))
    rule = graph["rule"]
    rule["version"] = "1.1"
    rule["recovery_catalog"] = [
        {"action_id": uid(801), "action": "reserve_allocation", "provider_id": uid(2), "dependent_id": uid(11),
         "min_quantity": 1, "max_quantity": 5, "cost": {"currency": "INR", "fixed_minor": 2000, "per_period_minor": 0}},
        {"action_id": uid(802), "action": "activate_standby", "provider_id": uid(4), "dependent_id": None,
         "min_quantity": 1, "max_quantity": 3, "cost": {"currency": "INR", "fixed_minor": 0, "per_period_minor": 5000}},
    ]
    rule["content_hash"] = digest({key: value for key, value in rule.items() if key != "content_hash"})
    payload = submission(graph)
    offers = {801: {"action_id": uid(801), "action": "reserve_allocation", "provider_id": uid(2),
                    "dependent_id": uid(11), "quantity": 1},
              802: {"action_id": uid(802), "action": "activate_standby", "provider_id": uid(4), "quantity": 3}}
    payload.update(candidate_id=str(uuid4()), actions=[offers[number] for number in action_numbers], budget_minor=budget)
    return payload


def recovery_request(payload: dict) -> RecoveryRequest:
    payload["input_hash"] = digest({
        "engine_version": ENGINE_VERSION, "snapshot_hash": payload["snapshot"]["content_hash"],
        "scenario": canonical_scenario(Scenario.model_validate(payload["scenario"])),
        "actions": sorted(payload["actions"], key=lambda action: action["action_id"]),
        "budget_minor": payload["budget_minor"],
    })
    return RecoveryRequest.model_validate_json(json.dumps(payload))


@pytest.mark.parametrize(("number", "cost", "served", "maths", "science"),
                         [(801, 2000, 7, 3, 4), (802, 15000, 10, 6, 4)])
def test_recovery_matches_independent_class_and_cost_fixture(number, cost, served, maths, science):
    payload = recovery_submission(action_numbers=(number,))
    original = copy.deepcopy(payload["snapshot"])
    result = recover(recovery_request(payload), Budget(monotonic() + 3))
    assert result.feasibility == "feasible"
    assert result.cost_minor == cost
    assert result.evaluation is not None
    assert result.evaluation.baseline.pools[0].served == 10
    assert result.evaluation.outcome.pools[0].served == served
    by_id = {row.entity_id: row for row in result.evaluation.outcome.entities}
    assert (by_id[uid(10)].served, by_id[uid(11)].served) == (maths, science)
    if number == 801:
        ledger = {(row.provider_id, row.dependent_id): row for row in result.evaluation.outcome.allocations}
        assert ledger[uid(2), uid(11)].reserved == 1
        assert by_id[uid(4)].state == "unavailable"
    assert payload["snapshot"] == original


def test_recovery_rejects_infeasible_budget_and_reserved_capacity():
    over_budget = recover(recovery_request(recovery_submission(budget=14999, action_numbers=(802,))), Budget(monotonic() + 3))
    assert over_budget.evaluation is None
    assert over_budget.cost_minor == 15000 and over_budget.violations[0].code == "budget_exceeded"
    payload = recovery_submission()
    payload["actions"][0]["quantity"] = 5
    over_capacity = recover(recovery_request(payload), Budget(monotonic() + 3))
    assert over_capacity.evaluation is None and over_capacity.violations[0].code == "provider_capacity"


def test_recovery_canonical_action_order_and_unchanged_legacy_operation():
    original = recovery_submission(action_numbers=(801, 802))
    reversed_actions = recovery_submission(action_numbers=(802, 801))
    left = recover(recovery_request(original), Budget(monotonic() + 3))
    right = recover(recovery_request(reversed_actions), Budget(monotonic() + 3))
    assert left.evaluation is not None and right.evaluation is not None
    assert left.evaluation.result_hash == right.evaluation.result_hash
    plain = submission(original["snapshot"]["content"])
    assert run(plain).outcome.pools[0].uncovered == 3


def test_standby_without_qualified_capacity_edge_is_infeasible_and_unpriced():
    payload = recovery_submission(action_numbers=(802,))
    graph = payload["snapshot"]["content"]
    standby = next(entity for entity in graph["entities"] if entity["id"] == uid(4))
    standby["attributes"]["qualifications"] = ["science"]
    graph["relationships"] = [edge for edge in graph["relationships"] if edge["provider_id"] != uid(4)]
    payload["snapshot"]["content_hash"] = submission(graph)["snapshot"]["content_hash"]

    result = recover(recovery_request(payload), Budget(monotonic() + 3))

    assert result.feasibility == "infeasible"
    assert result.cost_minor is None and result.evaluation is None
    assert result.violations[0].code == "invalid_standby"
    assert result.violations[0].entity_ids == [uid(4)]


def test_recovery_endpoint_requires_authentication_and_rejects_price_overrides():
    token = "recovery-test-only-secret-0000000000"
    app.dependency_overrides[get_settings] = lambda: Settings(token=SecretStr(token))
    try:
        with TestClient(app) as client:
            payload = recovery_request(recovery_submission(action_numbers=(802,))).model_dump(mode="json")
            headers = {"Authorization": f"Bearer {token}"}
            assert client.post("/v1/recovery/evaluate", json=payload).status_code == 401
            result = client.post("/v1/recovery/evaluate", json=payload, headers=headers)
            assert result.status_code == 200 and result.json()["cost_minor"] == 15000
            payload["actions"][0]["cost_minor"] = 0
            assert client.post("/v1/recovery/evaluate", json=payload, headers=headers).status_code == 422
    finally:
        app.dependency_overrides.clear()
