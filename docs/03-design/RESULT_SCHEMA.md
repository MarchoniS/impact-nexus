# Result schema

All wire records use strict objects, bounded arrays, canonical lowercase UUIDs, exact bounded integers, and schema_version `1.0`. Unknown properties are rejected. Nullable fields are marked ?. Implementation should generate OpenAPI from these DTOs and verify Laravel output validation against the same fixtures.

## Success envelope

| Field | Type and constraints |
| --- | --- |
| schema_version, engine_version, status | `1.0`, exact configured build string (max 64), and enum completed. |
| run_id, snapshot_id, input_hash, result_hash | UUID, UUID, two 64-character lowercase SHA-256 hex strings. Recovery/optimisation bind to the original run UUID plus their own candidate or search result identifier. |
| baseline, outcome | Metrics objects described below. |
| direct_impacts, indirect_impacts | Arrays of Impact, unique entity IDs with direct taking precedence across arrays. Total ≤ snapshot node bound. Affected resources are derived from their union; event counts are separate. |
| assumptions, warnings | Arrays of structured {code, entity_ids, message_key}; bounded 40 items each, messages use a safe local catalogue. |
| recovery_alternatives | Array of RecoveryEvaluation in the Laravel comparison projection. Engine success envelopes, including each candidate evaluation, always carry an empty array. The comparison projection does not recursively append alternatives to candidate results. |
| execution | {request_id: UUID, duration_ms: non-negative int}. Laravel persists finish and start metadata separately; hash excludes execution, run/snapshot row IDs and appended recovery records. |

`Metrics` contains {pools, entities, dependency_evaluations, allocations, constraint_violations}. Pools are {unit, horizon_days, demand, served, uncovered, covered_ratio: Ratio?, provider_usage: ProviderUsage[]}. Ratio is {numerator, denominator}, denominator > 0. ProviderUsage is {provider_id, available, allocated, ratio: Ratio?}. Entities are {entity_id, state: running|degraded|unavailable, demand: int?, served: int?, shortage: int?, unit: code?}. Dependency evaluations are {group_id, satisfied, provider_ids, matching_provider_ids, allocated: int?, required: int?}. Allocations are {provider_id, dependent_id, group_id, unit, quantity, reserved}; positive rows only, at most one per eligible edge. Constraint evidence is {code, entity_ids, group_id?, attributes}, where attributes are typed numeric/enum values for the documented constraint code. Arrays are sorted by canonical ID or unit. Required nullable fields have explicit null values.

## Causal impact and recovery

An Impact is {entity_id, before, after, event_refs, causes, consequence, paths, paths_truncated}. Before and after use the entity metric shape and include state and quantitative values when present. Event reference format is the canonical event ordinal plus target UUID. Causes are {kind: intrinsic|hard_gate|shared_pool|demand_change|reservation, group_id?, provider_ids, evidence_refs}. Evidence refs point to stable group, allocation pair or pool keys within the same result. Consequence is {state_change, served_delta: int?, shortage_delta: int?, unit?}. A path is an ordered array of {from_entity_id, to_entity_id, relationship_id}; cap path count at eight per impact. For pool-level redistribution, attach the ledger cause and affected event without inventing graph edges. Missing real-world time is never rendered as a duration per propagation step.

A RecoveryEvaluation is {candidate_id, feasibility: feasible|infeasible, cost_minor: int?, currency, warnings, violations, evaluation: SuccessEnvelope?}. Feasible carries a complete evaluation of the candidate; infeasible carries constraint codes and null evaluation. An unpriceable invalid candidate has null cost. Costs are incremental relative to the unchanged shortage scenario. An optimised search additionally reports termination status and proof limit from the [reverse design](REVERSE_SIMULATION.md).

## Error contract

{schema_version, request_id, code, retryable, details} is the only engine error shape. Details is a bounded array of {field, reason, entity_ids}, with no raw payload. Use `invalid_input`, `unsupported_rule`, `unsupported_cycle`, `unsupported_allocation_feedback`, `version_mismatch`, `payload_too_large`, `deadline_exceeded`, `non_convergent` (future), `unauthorised_service`, `engine_busy` and `engine_failure` as specified in [API contracts](API_CONTRACTS.md). Error responses contain no outcome metrics. Persist safe failure metadata and classify domain infeasibility independently from transport failures.
