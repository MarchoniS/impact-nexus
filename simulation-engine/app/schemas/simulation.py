from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

Id = Annotated[str, StringConstraints(pattern=r"^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$")]
Digest = Annotated[str, StringConstraints(pattern=r"^[0-9a-f]{64}$")]
Code = Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9]*(-[a-z0-9]+)*$", max_length=40)]
Version = Annotated[str, StringConstraints(min_length=1, max_length=64)]
Quantity = Annotated[int, Field(ge=0, le=10_000)]
NonNegative = Annotated[int, Field(ge=0, le=5_000_000)]
State = Literal["running", "degraded", "unavailable"]
Kind = Literal["operational", "allocation", "administrative", "containment", "financial"]
PositiveQuantity = Annotated[int, Field(ge=1, le=10_000)]
Money = Annotated[int, Field(ge=0, le=9_007_199_254_740_991)]
Currency = Annotated[str, StringConstraints(pattern=r"^[A-Z]{3}$")]


class StrictModel(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", frozen=True)


class Descriptor(StrictModel):
    type: Literal["codes"]
    required: bool


class EntityType(StrictModel):
    id: Id
    code: Code
    attribute_schema: Annotated[dict[Literal["qualifications"], Descriptor], Field(max_length=1)]


class RelationshipType(EntityType):
    kind: Kind


class Qualifications(StrictModel):
    qualifications: Annotated[list[Code], Field(min_length=1, max_length=16)] | None = None


class Entity(StrictModel):
    id: Id
    type_id: Id
    state: Literal["running", "unavailable"]
    criticality: Annotated[int, Field(ge=1, le=5)]
    capacity: Quantity | None
    demand: Quantity | None
    unit: Code | None
    attributes: Qualifications


class DependencyGroup(StrictModel):
    id: Id
    dependent_id: Id
    semantics: Literal["ALL", "ANY", "THRESHOLD"]
    requirements: Qualifications


class Relationship(StrictModel):
    id: Id
    type_id: Id
    provider_id: Id
    dependent_id: Id
    group_id: Id | None
    pair_limit: Quantity | None
    attributes: Qualifications


class Semantics(StrictModel):
    operators: tuple[Literal["ALL"], Literal["ANY"], Literal["THRESHOLD"]]
    units: tuple[Literal["periods-per-week"]]
    events: tuple[Literal["set_unavailable"]]


class ReserveAllocation(StrictModel):
    action_id: Id
    action: Literal["reserve_allocation"]
    provider_id: Id
    dependent_id: Id
    quantity: PositiveQuantity


class ActivateStandby(StrictModel):
    action_id: Id
    action: Literal["activate_standby"]
    provider_id: Id
    quantity: PositiveQuantity


RecoveryAction = Annotated[ReserveAllocation | ActivateStandby, Field(discriminator="action")]


class RecoveryPrice(StrictModel):
    currency: Currency
    fixed_minor: Annotated[int, Field(ge=0, le=1_000_000_000)]
    per_period_minor: Annotated[int, Field(ge=0, le=1_000_000_000)]


class RecoveryOffer(StrictModel):
    action_id: Id
    action: Literal["reserve_allocation", "activate_standby"]
    provider_id: Id
    dependent_id: Id | None
    min_quantity: PositiveQuantity
    max_quantity: PositiveQuantity
    cost: RecoveryPrice

    @model_validator(mode="after")
    def validate_bounds(self) -> "RecoveryOffer":
        if self.min_quantity > self.max_quantity or ((self.dependent_id is None) != (self.action == "activate_standby")):
            raise ValueError("invalid recovery offer")
        return self


class Rule(StrictModel):
    code: Literal["education"]
    version: Literal["1.0", "1.1"]
    content_hash: Digest
    semantics: Semantics
    recovery_catalog: list[RecoveryOffer] = Field(max_length=40)


class SnapshotContent(StrictModel):
    schema_version: Literal["1.0"]
    graph_revision: Annotated[int, Field(ge=0, le=9_007_199_254_740_991)]
    org_id: Id
    engine_compatibility: Version
    horizon_days: Literal[7]
    currency: Currency
    rule: Rule
    entity_types: list[EntityType] = Field(max_length=500)
    relationship_types: list[RelationshipType] = Field(max_length=500)
    entities: list[Entity] = Field(max_length=500)
    groups: list[DependencyGroup] = Field(max_length=2_000)
    relationships: list[Relationship] = Field(max_length=2_000)


class Snapshot(StrictModel):
    snapshot_id: Id
    content_hash: Digest
    content: SnapshotContent


class Event(StrictModel):
    action: Literal["set_unavailable"]
    entity_ids: list[Id] = Field(min_length=1, max_length=25)


class Scenario(StrictModel):
    schema_version: Literal["1.0"]
    name: Annotated[str, StringConstraints(min_length=1, max_length=120)]
    events: list[Event] = Field(min_length=1, max_length=20)


class GraphRequest(StrictModel):
    schema_version: Literal["1.0"]
    request_id: Id
    expected_engine_version: Version
    budget_ms: Annotated[int, Field(ge=1, le=3_000)]
    snapshot: Snapshot


class SimRequest(GraphRequest):
    run_id: Id
    scenario: Scenario
    input_hash: Digest


class RecoveryRequest(SimRequest):
    candidate_id: Id
    actions: list[RecoveryAction] = Field(min_length=1, max_length=4)
    budget_minor: Money | None = None


class Ratio(StrictModel):
    numerator: NonNegative
    denominator: Annotated[int, Field(gt=0, le=5_000_000)]


class ProviderUsage(StrictModel):
    provider_id: Id
    available: Quantity
    allocated: Quantity
    ratio: Ratio | None


class Pool(StrictModel):
    unit: Code
    horizon_days: Literal[7]
    demand: NonNegative
    served: NonNegative
    uncovered: NonNegative
    covered_ratio: Ratio | None
    provider_usage: list[ProviderUsage] = Field(max_length=500)


class EntityMetric(StrictModel):
    entity_id: Id
    state: State
    demand: Quantity | None
    served: Quantity | None
    shortage: Quantity | None
    unit: Code | None


class Evaluation(StrictModel):
    group_id: Id
    satisfied: bool
    provider_ids: list[Id] = Field(max_length=500)
    matching_provider_ids: list[Id] = Field(max_length=500)
    allocated: Quantity | None
    required: Quantity | None


class Allocation(StrictModel):
    provider_id: Id
    dependent_id: Id
    group_id: Id
    unit: Code
    quantity: Annotated[int, Field(gt=0, le=10_000)]
    reserved: Quantity


class Constraint(StrictModel):
    code: Literal["blocked", "uncovered"]
    entity_ids: list[Id] = Field(max_length=1)
    group_id: Id | None
    attributes: dict[Literal["shortage"], Quantity]


class Metrics(StrictModel):
    pools: list[Pool] = Field(max_length=1)
    entities: list[EntityMetric] = Field(max_length=500)
    dependency_evaluations: list[Evaluation] = Field(max_length=2_000)
    allocations: list[Allocation] = Field(max_length=2_000)
    constraint_violations: list[Constraint] = Field(max_length=500)


class Cause(StrictModel):
    kind: Literal["intrinsic", "hard_gate", "shared_pool"]
    group_id: Id | None
    provider_ids: list[Id] = Field(max_length=500)
    evidence_refs: list[str] = Field(max_length=3)


class Segment(StrictModel):
    from_entity_id: Id
    to_entity_id: Id
    relationship_id: Id


class Consequence(StrictModel):
    state_change: bool
    served_delta: int | None
    shortage_delta: int | None
    unit: Code | None


class Impact(StrictModel):
    entity_id: Id
    before: EntityMetric
    after: EntityMetric
    event_refs: list[str] = Field(max_length=500)
    causes: list[Cause] = Field(max_length=2_001)
    consequence: Consequence
    paths: list[list[Segment]] = Field(max_length=8)
    paths_truncated: bool


class Notice(StrictModel):
    code: Code
    entity_ids: list[Id] = Field(max_length=500)
    message_key: Code


class Execution(StrictModel):
    request_id: Id
    duration_ms: NonNegative


class GraphResult(StrictModel):
    valid: Literal[True] = True
    content_hash: Digest
    warnings: list[Notice] = Field(max_length=40)


class SimResult(StrictModel):
    schema_version: Literal["1.0"] = "1.0"
    engine_version: Version
    status: Literal["completed"] = "completed"
    run_id: Id
    snapshot_id: Id
    input_hash: Digest
    result_hash: Digest
    baseline: Metrics
    outcome: Metrics
    direct_impacts: list[Impact] = Field(max_length=500)
    indirect_impacts: list[Impact] = Field(max_length=500)
    assumptions: list[Notice] = Field(max_length=40)
    warnings: list[Notice] = Field(max_length=40)
    recovery_alternatives: list[object] = Field(max_length=0)
    execution: Execution


class RecoveryViolation(StrictModel):
    code: Literal["invalid_offer", "duplicate_action", "invalid_standby", "standby_blocked", "ineligible_pair",
                  "pair_limit", "provider_capacity", "consumer_demand", "budget_exceeded"]
    entity_ids: list[Id] = Field(max_length=2)


class RecoveryEvaluation(StrictModel):
    candidate_id: Id
    feasibility: Literal["feasible", "infeasible"]
    cost_minor: Money | None
    currency: Currency
    input_hash: Digest
    warnings: list[Notice] = Field(max_length=40)
    violations: list[RecoveryViolation] = Field(max_length=4)
    evaluation: SimResult | None
