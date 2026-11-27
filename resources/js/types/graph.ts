export type Entity = {
    id: string;
    entity_type_id: string;
    code: string;
    label: string;
    state: 'running' | 'unavailable';
    criticality: number;
    capacity: number | null;
    demand: number | null;
    unit: string | null;
    attributes: { qualifications?: string[] };
};

export type EntityType = {
    id: string;
    code: string;
    label: string;
    attribute_schema: { qualifications?: { required: boolean } };
};

export type RelationshipType = {
    id: string;
    label: string;
    kind:
        | 'operational'
        | 'allocation'
        | 'administrative'
        | 'containment'
        | 'financial';
};

export type Relationship = {
    id: string;
    type_id: string;
    provider_id: string;
    dependent_id: string;
    group_id: string | null;
    pair_limit: number | null;
};

export type Group = {
    id: string;
    dependent_id: string;
    code: string;
    semantics: 'ALL' | 'ANY' | 'THRESHOLD';
    requirements: { qualifications?: string[] };
};
