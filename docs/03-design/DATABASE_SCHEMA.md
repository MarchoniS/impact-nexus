# PostgreSQL logical schema

**Proposal.** The MVP uses one relational store. This is a design dictionary. Migration files belong to Build. Use organisation-owned UUIDs for domain entities and preserve the selected Laravel starter's identity/session conventions.

## Conventions

- Fields are NOT NULL and have no default unless marked nullable (?) or given a default. UUID PKs are supplied by Laravel. Tenant tables have a non-null UUID org_id referencing organizations.id, with RESTRICT deletion. Each tenant table with an id has UNIQUE (org_id, id), even when id itself is the PK.
- FK → tenant target means (org_id, target_id) referencing (org_id, id). All FK deletions default to RESTRICT. The specific wider FK on relationships is described below. Each referencing index starts with the FK columns unless covered by another named index or key. All times are timestamptz UTC; created_at defaults to now(). Mutable tables use updated_at default now(), updated by application writes.
- Object/array columns have a jsonb_typeof check for the indicated shape, and domain schemas are validated in the application. Use text CHECK enums and explicit bounds rather than programmable rules. Quantities fit non-negative int and are capped at 10,000 per input field. Money uses bigint with JSON-safe bounds. Hashes are bytea with octet_length = 32, serialized externally as lowercase hex.
- Organisation ownership is enforced in memberships and every domain table. Global identities and sessions are exceptions. Runtime credentials neither own tables nor have DDL privileges. See [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html).

## Identity and model

| Table and purpose | Columns beyond conventions | Keys, checks and query indexes |
| --- | --- | --- |
| users · identity | id bigint generated identity PK; name varchar(120); email varchar(254); password varchar(255); created_at; updated_at | Canonical lowercased email unique. Trimmed lengths validated in application. Store password hash only. Optional starter features excluded unless adopted with their schema. |
| sessions · server-side login state | id varchar(255) PK; user_id bigint?; ip_address varchar(45)?; user_agent text?; payload text; last_activity bigint | user_id references users.id ON DELETE CASCADE, indexes (user_id) and (last_activity). Use UTC Unix seconds, non-negative. Session expiry and rotation enforced by Laravel. |
| organizations · tenant root | id uuid PK; name varchar(120); slug varchar(120); graph_revision bigint default 0; created_at; updated_at | UNIQUE (slug), revision ≥ 0. Normalised slug format and name length validated. |
| organization_users · owner and membership | org_id uuid; user_id bigint; role varchar(16) default owner; created_at | PK (org_id,user_id), FK user_id, UNIQUE (org_id) for one MVP owner per tenant, CHECK role = owner, index (user_id, org_id). Membership added in the organisation creation transaction. |
| entity_types · scoped type catalog | id uuid PK; org_id; code varchar(40); label varchar(120); attribute_schema jsonb object default {}; created_at; updated_at | UNIQUE (org_id,code). Definitions are validated before writes to dependent entities. |
| entities · live graph nodes | id uuid PK; org_id; entity_type_id uuid; code varchar(80); label varchar(120); state varchar(16) default running; criticality smallint default 1; capacity int?; demand int?; unit varchar(32)?; attributes jsonb object default {}; created_at; updated_at | FK → entity_types; UNIQUE (org_id,code); index (org_id,entity_type_id). State running/unavailable, criticality 1–5, capacity and demand non-negative and mutually exclusive. Unit present exactly when a quantity appears. |
| relationship_types · scoped edge catalog | id uuid PK; org_id; code varchar(40); label varchar(120); kind varchar(24); attribute_schema jsonb object default {}; created_at; updated_at | UNIQUE (org_id,code). Kind is operational, allocation, administrative, containment or financial. Reject incompatible kind changes while edges reference the type. |
| dependency_groups · typed target policies | id uuid PK; org_id; dependent_id uuid; code varchar(40); semantics varchar(16); requirements jsonb object default {}; created_at; updated_at | FK → entities; UNIQUE (org_id,dependent_id,code), UNIQUE (org_id,id,dependent_id). CHECK ALL/ANY/THRESHOLD and a partial unique index on (org_id,dependent_id) where THRESHOLD. Requirements hold qualification codes, when applicable. |
| relationships · live directed edges | id uuid PK; org_id; type_id uuid; provider_id uuid; dependent_id uuid; group_id uuid?; pair_limit int?; attributes jsonb object default {}; created_at; updated_at | FKs → relationship_types and → entities for both endpoints; FK (org_id,group_id,dependent_id) → dependency_groups (org_id,id,dependent_id). Reject identical endpoints and negative limits. Unique scoped (type_id, provider_id, dependent_id, group_id) with NULLS NOT DISTINCT; unique (org_id,group_id,provider_id) for grouped edges. Index (org_id,provider_id), (org_id,dependent_id) plus type and group FK indexes. Application checks group presence and pair limit by kind. |

## Capture, execution and audit

| Table and purpose | Columns beyond conventions | Keys, checks and query indexes |
| --- | --- | --- |
| rule_versions · published typed policy | id uuid PK; org_id; code varchar(40); version varchar(24); payload jsonb object; content_hash bytea; created_at | UNIQUE (org_id,code,version). Bundled core rules are seeded read-only to the runtime. New versions insert new rows. |
| snapshots · frozen graph and policies | id uuid PK; org_id; rule_version_id uuid; schema_version varchar(16); graph_revision bigint; content_hash bytea; payload jsonb object; created_at | FK → rule_versions; revision ≥ 0; UNIQUE (org_id,content_hash); index (org_id,created_at,id). Payload contains the full rule version, graph and algorithm compatibility. |
| scenarios · editable user draft | id uuid PK; org_id; created_by bigint; name varchar(120); revision bigint default 0; definition jsonb object; created_at; updated_at | FK (org_id,created_by) → organization_users; revision ≥ 0; index (org_id,updated_at,id). Events are stored as a validated bounded array inside definition. |
| simulation_runs · request, lifecycle and provenance | id uuid PK; org_id; snapshot_id uuid; scenario_id uuid; created_by bigint; idempotency_key uuid; request_hash bytea; frozen_scenario jsonb object; engine_version varchar(64); state varchar(16) default pending; attempt int default 0; lease_token uuid?; lease_until timestamptz?; error_code varchar(48)?; finished_at timestamptz?; created_at | FKs → snapshots and scenarios, actor via membership. UNIQUE (org_id,idempotency_key); state and lease rules below. History index (org_id,created_at DESC,id DESC), pending work partial index (lease_until) for running. |
| simulation_results · immutable successful result | org_id; run_id uuid PK; schema_version varchar(16); result_hash bytea; payload jsonb object; created_at | FK (org_id,run_id) → simulation_runs; UNIQUE (org_id,run_id). Impacts, constraint evidence and metrics live in a versioned payload bounded by response limits. |
| recovery_plans · candidate and evaluation history | id uuid PK; org_id; run_id uuid; created_by bigint; label varchar(120); idempotency_key uuid; request_hash bytea; actions jsonb array; state varchar(16) default pending; attempt int default 0; lease_token uuid?; lease_until timestamptz?; feasibility varchar(16)?; cost_minor bigint?; result jsonb object?; result_hash bytea?; error_code varchar(48)?; finished_at timestamptz?; created_at | FK (org_id,run_id) → simulation_results (org_id,run_id), actor via membership. UNIQUE (org_id,idempotency_key). Index (org_id,run_id,created_at,id), running lease index. Completed rows carry explicit feasible/infeasible decision and result/hash. Cost nullable for rejected candidates with no priceable result, otherwise non-negative. |
| audit_logs · scoped receipts | id uuid PK; org_id; actor_user_id bigint?; correlation_id uuid; action varchar(48); subject_kind varchar(24); subject_id uuid?; outcome varchar(24); details jsonb object default {}; created_at | Nullable actor FK (org_id,actor_user_id) → organization_users. Subject is an audit reference without cascade FK. Index (org_id,created_at,id) and (org_id,correlation_id). Restricted action/outcome sets and scalar allowlist for details. |

Run and candidate state is pending/running/completed/failed. Only running rows have both lease fields. Terminal rows have finished_at and only failed rows have error_code. Attempt ≥ 0. Candidate feasibility, result/hash and quoted cost are terminal-success fields; infeasibility is a completed evaluation with no outcome metrics. Protect frozen input columns and terminal rows with update grants plus guard triggers. A Laravel transaction inserts a result and updates the run atomically under its lease. Enforce completed if and only if a result exists in the service workflow and test that invariant across rollback and retry. Session and graph role writes use only the scoped application services.

## Deletion and retention

Keep graph rows until explicit authorised edits. An entity removal transaction lists and removes its grouped relationships and owned groups, validates surviving groups, then removes the entity and increments graph_revision. A change that empties a required surviving group needs explicit group removal in the same edit. Reject referenced type and rule deletion. Historical snapshots have embedded graph content and no foreign keys back to entities; run links restrict deletion of scenario metadata while retained. MVP omits tenant / account deletion UI. Use a maintenance role for controlled purge, with parent dependencies resolved in reverse order and no deletion of snapshots still referenced by retained runs. Proposed demo retention is through competition review plus 90 days for run/candidate/results and redacted audit, then explicit maintenance review. Session inactivity uses configurable bounded expiry. Real data retention requires a separately agreed policy.

## Table scope decisions

| Candidate tables | MVP disposition |
| --- | --- |
| entity_type_attributes | Fold typed definitions into entity_types.attribute_schema. |
| simulation_rules | Use scope and code in rule_versions. No rule authoring UI. |
| snapshot_entities, snapshot_relationships | Freeze both in snapshots.payload. |
| scenario_events, simulation_impacts, recovery_actions | Keep as nested bounded contracts in scenarios/runs, results and recovery plans. |
| data_sources, data_imports | Defer. For an optional import, keep a bounded expiring tenant/revision-scoped preview and audit its committed result. Persist import tracking only if needed. |
| risk_assessments, scenario_comparisons | Defer persistence. Derived views are sufficient for initial optional prototypes. |
| industry_templates | Versioned demo fixture files seed generic types and graphs. A template catalogue is deferred. |
| jobs, failed_jobs | Starter-managed infrastructure only if database queue is activated. Keep opaque run identifiers in queue payloads; queue tables grant no access to tenant data. Password reset and starter-only tables require feature review. |

See [ERD](ERD.md), [entity model](ENTITY_MODEL.md) and [snapshot design](SNAPSHOT_DESIGN.md).
