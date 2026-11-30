import type { Group, Relationship, RelationshipType } from '@/types/graph';
import type { Organization } from '@/types/workspace';

export type State = 'running' | 'degraded' | 'unavailable';
export type RunState = 'pending' | 'running' | 'completed' | 'failed';
export type Ratio = { numerator: number; denominator: number };
export type StudioEntity = {
    id: string;
    label: string;
    type_id: string;
    state: 'running' | 'unavailable';
    capacity: number | null;
    demand: number | null;
    unit: string | null;
    criticality?: number;
};
export type Source = {
    id: string | null;
    revision: number;
    engine_version: string;
    entities: StudioEntity[];
    entity_types: { id: string; code: string; label?: string }[];
    relationship_types: (Omit<RelationshipType, 'label'> & {
        code: string;
        label?: string;
    })[];
    relationships: Relationship[];
    groups: Pick<Group, 'id' | 'dependent_id' | 'semantics'>[];
};
export type EntityMetric = {
    entity_id: string;
    state: State;
    demand: number | null;
    served: number | null;
    shortage: number | null;
    unit: string | null;
};
export type ProviderUsage = {
    provider_id: string;
    available: number;
    allocated: number;
    ratio: Ratio | null;
};
export type Pool = {
    unit: string;
    demand: number;
    served: number;
    uncovered: number;
    covered_ratio: Ratio | null;
    provider_usage: ProviderUsage[];
};
export type Dependency = {
    group_id: string;
    satisfied: boolean;
    provider_ids: string[];
    matching_provider_ids: string[];
    allocated: number | null;
    required: number | null;
};
export type Allocation = {
    provider_id: string;
    dependent_id: string;
    group_id: string;
    unit: string;
    quantity: number;
};
export type Metrics = {
    pools: Pool[];
    entities: EntityMetric[];
    dependency_evaluations: Dependency[];
    allocations: Allocation[];
};
export type Segment = {
    from_entity_id: string;
    to_entity_id: string;
    relationship_id: string;
};
export type Impact = {
    entity_id: string;
    before: EntityMetric;
    after: EntityMetric;
    event_refs: string[];
    causes: {
        kind: 'intrinsic' | 'hard_gate' | 'shared_pool';
        group_id: string | null;
        provider_ids: string[];
        evidence_refs: string[];
    }[];
    paths: Segment[][];
    paths_truncated: boolean;
};
export type Result = {
    baseline: Metrics;
    outcome: Metrics;
    direct_impacts: Impact[];
    indirect_impacts: Impact[];
    assumptions?: { code: string; entity_ids: string[]; message_key: string }[];
    warnings?: { code: string; entity_ids: string[]; message_key: string }[];
};
export type Run = {
    id: string;
    scenario: string;
    description: string | null;
    targets: string[];
    state: RunState;
    error: string | null;
    can_retry: boolean;
    engine_version: string;
    snapshot_id: string;
    result: Result | null;
};
export type HistoryRow = {
    id: string;
    name: string;
    state: RunState;
    snapshot_id: string;
    created_at: string;
    finished_at: string | null;
    engine_version: string;
    coverage: Ratio | null;
};
export type StudioProps = {
    organization: Organization;
    source: Source;
    snapshots: { id: string; graph_revision: number }[];
    selected: Run | null;
    duplicate: boolean;
    history: HistoryRow[];
    paging: { current: number; last: number };
    filters: { q: string; status: string };
};
