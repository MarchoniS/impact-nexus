<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE recovery_plans (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL,
                run_id uuid NOT NULL,
                created_by bigint NOT NULL,
                label varchar(120) NOT NULL,
                idempotency_key uuid NOT NULL,
                request_hash bytea NOT NULL CHECK (octet_length(request_hash) = 32),
                actions jsonb NOT NULL CHECK (jsonb_typeof(actions) = 'array'),
                budget_minor bigint NULL CHECK (budget_minor >= 0),
                state varchar(16) NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'running', 'completed', 'failed')),
                attempt integer NOT NULL DEFAULT 0 CHECK (attempt BETWEEN 0 AND 3),
                lease_token uuid NULL,
                lease_until timestamptz NULL,
                feasibility varchar(16) NULL CHECK (feasibility IN ('feasible', 'infeasible')),
                cost_minor bigint NULL CHECK (cost_minor >= 0),
                result jsonb NULL CHECK (jsonb_typeof(result) = 'object'),
                result_hash bytea NULL CHECK (octet_length(result_hash) = 32),
                error_code varchar(48) NULL,
                finished_at timestamptz NULL,
                created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (org_id, idempotency_key),
                FOREIGN KEY (org_id, run_id) REFERENCES simulation_results (org_id, run_id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, created_by) REFERENCES organization_users (org_id, user_id) ON DELETE RESTRICT,
                CHECK ((state = 'running') = (lease_token IS NOT NULL AND lease_until IS NOT NULL)),
                CHECK ((lease_token IS NULL) = (lease_until IS NULL)),
                CHECK ((state IN ('completed', 'failed')) = (finished_at IS NOT NULL)),
                CHECK ((state = 'failed') = (error_code IS NOT NULL)),
                CHECK ((state = 'completed') = (feasibility IS NOT NULL AND result IS NOT NULL AND result_hash IS NOT NULL)),
                CHECK (state = 'completed' OR (feasibility IS NULL AND result IS NULL AND result_hash IS NULL AND cost_minor IS NULL))
            );
            CREATE INDEX recovery_plans_run_index ON recovery_plans (org_id, run_id, created_at, id);
            CREATE INDEX recovery_plans_lease_index ON recovery_plans (lease_until) WHERE state = 'running';
            CREATE OR REPLACE FUNCTION nexus_guard_recovery() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF OLD.state IN ('completed', 'failed') OR
                   ROW(OLD.id, OLD.org_id, OLD.run_id, OLD.created_by, OLD.label, OLD.idempotency_key,
                       OLD.request_hash, OLD.actions, OLD.budget_minor, OLD.created_at)
                   IS DISTINCT FROM
                   ROW(NEW.id, NEW.org_id, NEW.run_id, NEW.created_by, NEW.label, NEW.idempotency_key,
                       NEW.request_hash, NEW.actions, NEW.budget_minor, NEW.created_at) THEN
                    RAISE EXCEPTION 'Nexus recovery inputs or terminal state are immutable' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER nexus_recovery_guard BEFORE UPDATE ON recovery_plans
                FOR EACH ROW EXECUTE FUNCTION nexus_guard_recovery();
            CREATE TRIGGER nexus_recovery_retain BEFORE DELETE ON recovery_plans
                FOR EACH ROW EXECUTE FUNCTION nexus_immutable_record();
            DO $$ BEGIN
                IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'impact_nexus_app') THEN
                    REVOKE DELETE ON recovery_plans FROM impact_nexus_app;
                END IF;
            END $$;
            SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE recovery_plans; DROP FUNCTION nexus_guard_recovery();');
    }
};
