<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE rule_versions (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                code varchar(40) NOT NULL,
                version varchar(24) NOT NULL,
                payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
                content_hash bytea NOT NULL CHECK (octet_length(content_hash) = 32),
                created_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, code, version)
            );

            CREATE TABLE snapshots (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                rule_version_id uuid NOT NULL,
                schema_version varchar(16) NOT NULL,
                graph_revision bigint NOT NULL CHECK (graph_revision >= 0),
                content_hash bytea NOT NULL CHECK (octet_length(content_hash) = 32),
                payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
                labels jsonb NOT NULL CHECK (jsonb_typeof(labels) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, content_hash),
                FOREIGN KEY (org_id, rule_version_id) REFERENCES rule_versions (org_id, id) ON DELETE RESTRICT
            );
            CREATE INDEX snapshots_rule_index ON snapshots (org_id, rule_version_id);

            CREATE TABLE scenarios (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                created_by bigint NOT NULL,
                name varchar(120) NOT NULL,
                revision bigint NOT NULL DEFAULT 0 CHECK (revision >= 0),
                definition jsonb NOT NULL CHECK (jsonb_typeof(definition) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id),
                FOREIGN KEY (org_id, created_by) REFERENCES organization_users (org_id, user_id) ON DELETE RESTRICT
            );
            CREATE INDEX scenarios_actor_index ON scenarios (org_id, created_by);

            CREATE TABLE simulation_runs (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                snapshot_id uuid NOT NULL,
                scenario_id uuid NOT NULL,
                created_by bigint NOT NULL,
                idempotency_key uuid NOT NULL,
                request_hash bytea NOT NULL CHECK (octet_length(request_hash) = 32),
                frozen_scenario jsonb NOT NULL CHECK (jsonb_typeof(frozen_scenario) = 'object'),
                engine_version varchar(64) NOT NULL,
                state varchar(16) NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'running', 'completed', 'failed')),
                attempt integer NOT NULL DEFAULT 0 CHECK (attempt >= 0),
                lease_token uuid,
                lease_until timestamptz,
                error_code varchar(48),
                finished_at timestamptz,
                created_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, idempotency_key),
                FOREIGN KEY (org_id, snapshot_id) REFERENCES snapshots (org_id, id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, scenario_id) REFERENCES scenarios (org_id, id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, created_by) REFERENCES organization_users (org_id, user_id) ON DELETE RESTRICT,
                CHECK ((state = 'running') = (lease_token IS NOT NULL AND lease_until IS NOT NULL)),
                CHECK ((lease_token IS NULL) = (lease_until IS NULL)),
                CHECK ((state IN ('completed', 'failed')) = (finished_at IS NOT NULL)),
                CHECK ((state = 'failed') = (error_code IS NOT NULL))
            );
            CREATE INDEX simulation_runs_snapshot_index ON simulation_runs (org_id, snapshot_id);
            CREATE INDEX simulation_runs_scenario_index ON simulation_runs (org_id, scenario_id);
            CREATE INDEX simulation_runs_actor_index ON simulation_runs (org_id, created_by);
            CREATE INDEX simulation_runs_history_index ON simulation_runs (org_id, created_at DESC, id DESC);
            CREATE INDEX simulation_runs_lease_index ON simulation_runs (lease_until) WHERE state = 'running';

            CREATE TABLE simulation_results (
                run_id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                schema_version varchar(16) NOT NULL,
                result_hash bytea NOT NULL CHECK (octet_length(result_hash) = 32),
                payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, run_id),
                FOREIGN KEY (org_id, run_id) REFERENCES simulation_runs (org_id, id) ON DELETE RESTRICT
            );

            CREATE OR REPLACE FUNCTION nexus_immutable_record() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Nexus record is immutable' USING ERRCODE = '23514';
            END
            $$;

            CREATE TRIGGER nexus_rules_immutable BEFORE UPDATE OR DELETE ON rule_versions
                FOR EACH ROW EXECUTE FUNCTION nexus_immutable_record();
            CREATE TRIGGER nexus_snapshots_immutable BEFORE UPDATE OR DELETE ON snapshots
                FOR EACH ROW EXECUTE FUNCTION nexus_immutable_record();
            CREATE TRIGGER nexus_results_immutable BEFORE UPDATE OR DELETE ON simulation_results
                FOR EACH ROW EXECUTE FUNCTION nexus_immutable_record();

            CREATE OR REPLACE FUNCTION nexus_guard_run() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF OLD.state IN ('completed', 'failed') OR
                    (to_jsonb(OLD) - ARRAY['state','attempt','lease_token','lease_until','error_code','finished_at']) <>
                    (to_jsonb(NEW) - ARRAY['state','attempt','lease_token','lease_until','error_code','finished_at']) THEN
                    RAISE EXCEPTION 'Nexus run inputs or terminal state are immutable' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END
            $$;

            CREATE TRIGGER nexus_runs_guard BEFORE UPDATE ON simulation_runs
                FOR EACH ROW EXECUTE FUNCTION nexus_guard_run();
            CREATE TRIGGER nexus_runs_preserve BEFORE DELETE ON simulation_runs
                FOR EACH ROW EXECUTE FUNCTION nexus_immutable_record();

            -- The isolated test owner can exercise the guards. Restrict the runtime role when provisioned.
            DO $$ BEGIN
                IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'impact_nexus_app') THEN
                    EXECUTE 'REVOKE UPDATE, DELETE ON rule_versions, snapshots, simulation_results FROM impact_nexus_app';
                END IF;
            END $$;
            SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE simulation_results, simulation_runs, scenarios, snapshots, rule_versions; DROP FUNCTION nexus_guard_run(), nexus_immutable_record();');
    }
};
