# MVP entity relationships

The [data dictionary](DATABASE_SCHEMA.md) is authoritative for column types, compound keys and bounds. Every internal domain association shown is tenant-qualified except global users. Sessions can be anonymous.

~~~mermaid
erDiagram
    USERS {
        bigint id PK
        varchar email UK
    }
    SESSIONS {
        varchar id PK
        bigint user_id FK
        bigint last_activity
    }
    ORGANIZATIONS {
        uuid id PK
        varchar slug UK
        bigint graph_revision
    }
    ORGANIZATION_USERS {
        uuid org_id PK,FK
        bigint user_id PK,FK
        varchar role
    }
    ENTITY_TYPES {
        uuid id PK
        uuid org_id FK
        varchar code
        jsonb attribute_schema
    }
    ENTITIES {
        uuid id PK
        uuid org_id FK
        uuid entity_type_id FK
        varchar state
        int capacity
        int demand
        varchar unit
    }
    RELATIONSHIP_TYPES {
        uuid id PK
        uuid org_id FK
        varchar kind
    }
    DEPENDENCY_GROUPS {
        uuid id PK
        uuid org_id FK
        uuid dependent_id FK
        varchar semantics
    }
    RELATIONSHIPS {
        uuid id PK
        uuid org_id FK
        uuid type_id FK
        uuid provider_id FK
        uuid dependent_id FK
        uuid group_id FK
    }
    RULE_VERSIONS {
        uuid id PK
        uuid org_id FK
        varchar version
        bytea content_hash
    }
    SNAPSHOTS {
        uuid id PK
        uuid org_id FK
        uuid rule_version_id FK
        bytea content_hash
        jsonb payload
    }
    SCENARIOS {
        uuid id PK
        uuid org_id FK
        bigint created_by FK
        jsonb definition
    }
    SIMULATION_RUNS {
        uuid id PK
        uuid org_id FK
        uuid snapshot_id FK
        uuid scenario_id FK
        bigint created_by FK
        varchar state
    }
    SIMULATION_RESULTS {
        uuid run_id PK,FK
        uuid org_id FK
        bytea result_hash
        jsonb payload
    }
    RECOVERY_PLANS {
        uuid id PK
        uuid org_id FK
        uuid run_id FK
        bigint created_by FK
        bigint cost_minor
    }
    AUDIT_LOGS {
        uuid id PK
        uuid org_id FK
        bigint actor_user_id FK
        uuid correlation_id
    }
    USERS ||--o{ ORGANIZATION_USERS : joins
    USERS o|--o{ SESSIONS : authenticates
    ORGANIZATIONS ||--|| ORGANIZATION_USERS : owns
    ORGANIZATIONS ||--o{ ENTITY_TYPES : defines
    ORGANIZATIONS ||--o{ RELATIONSHIP_TYPES : defines
    ORGANIZATIONS ||--o{ ENTITIES : owns
    ORGANIZATIONS ||--o{ DEPENDENCY_GROUPS : owns
    ORGANIZATIONS ||--o{ RELATIONSHIPS : owns
    ORGANIZATIONS ||--o{ RULE_VERSIONS : publishes
    ORGANIZATIONS ||--o{ SNAPSHOTS : owns
    ORGANIZATIONS ||--o{ SCENARIOS : owns
    ORGANIZATIONS ||--o{ SIMULATION_RUNS : owns
    ORGANIZATIONS ||--o{ SIMULATION_RESULTS : owns
    ORGANIZATIONS ||--o{ RECOVERY_PLANS : owns
    ORGANIZATIONS ||--o{ AUDIT_LOGS : owns
    ENTITY_TYPES ||--o{ ENTITIES : classifies
    RELATIONSHIP_TYPES ||--o{ RELATIONSHIPS : classifies
    ENTITIES ||--o{ RELATIONSHIPS : provides
    ENTITIES ||--o{ RELATIONSHIPS : depends
    ENTITIES ||--o{ DEPENDENCY_GROUPS : requires
    DEPENDENCY_GROUPS o|--o{ RELATIONSHIPS : groups
    RULE_VERSIONS ||--o{ SNAPSHOTS : pins
    ORGANIZATION_USERS ||--o{ SCENARIOS : creates
    ORGANIZATION_USERS ||--o{ SIMULATION_RUNS : requests
    ORGANIZATION_USERS ||--o{ RECOVERY_PLANS : evaluates
    ORGANIZATION_USERS o|--o{ AUDIT_LOGS : acts
    SCENARIOS ||--o{ SIMULATION_RUNS : originates
    SNAPSHOTS ||--o{ SIMULATION_RUNS : inputs
    SIMULATION_RUNS ||--o| SIMULATION_RESULTS : produces
    SIMULATION_RESULTS ||--o{ RECOVERY_PLANS : evaluates
~~~

One owner membership per organisation in the MVP is enforced by the unique org_id constraint. A recovery references a completed result in the same tenant. Snapshot entities and relationships are immutable embedded records, so later live-graph deletion leaves saved history intact.
