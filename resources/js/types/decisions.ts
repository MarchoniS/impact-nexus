import type { Result, RunState, Source } from '@/types/studio';
import type { Organization } from '@/types/workspace';

export type DecisionOption = {
    id: string;
    name: string;
    snapshot_id: string;
    engine_version: string;
};
export type SavedRun = DecisionOption & {
    compatible: boolean;
    description: string | null;
    targets: string[];
    result: Result | null;
};
export type RecoveryOffer = {
    action_id: string;
    action: 'activate_standby' | 'reserve_allocation';
    provider_id: string;
    dependent_id: string | null;
    min_quantity: number;
    max_quantity: number;
};
export type Recovery = {
    id: string;
    label: string;
    state: RunState;
    budget_minor: number | null;
    result: {
        feasibility: 'feasible' | 'infeasible';
        cost_minor: number | null;
        currency: string;
        violations: { code: string; entity_ids: string[] }[];
        evaluation: Result | null;
    } | null;
};
export type DecisionProps = {
    organization: Organization;
    graph: Source | null;
    options: DecisionOption[];
    runs: SavedRun[];
    basis: {
        rule: string;
        horizon: number;
        currency: string;
        hash: string;
    } | null;
    offers: RecoveryOffer[];
    recoveries: Recovery[];
};
