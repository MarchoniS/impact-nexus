<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE entity_types (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                code varchar(40) NOT NULL,
                label varchar(120) NOT NULL,
                attribute_schema jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attribute_schema) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, code)
            );

            CREATE TABLE entities (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                entity_type_id uuid NOT NULL,
                code varchar(80) NOT NULL,
                label varchar(120) NOT NULL,
                state varchar(16) NOT NULL DEFAULT 'running' CHECK (state IN ('running', 'unavailable')),
                criticality smallint NOT NULL DEFAULT 1 CHECK (criticality BETWEEN 1 AND 5),
                capacity integer CHECK (capacity BETWEEN 0 AND 10000),
                demand integer CHECK (demand BETWEEN 0 AND 10000),
                unit varchar(32),
                attributes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attributes) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, code),
                FOREIGN KEY (org_id, entity_type_id) REFERENCES entity_types (org_id, id) ON DELETE RESTRICT,
                CHECK (num_nonnulls(capacity, demand) <= 1),
                CHECK ((unit IS NULL) = (capacity IS NULL AND demand IS NULL))
            );

            CREATE TABLE relationship_types (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                code varchar(40) NOT NULL,
                label varchar(120) NOT NULL,
                kind varchar(24) NOT NULL CHECK (kind IN ('operational', 'allocation', 'administrative', 'containment', 'financial')),
                attribute_schema jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attribute_schema) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, code)
            );

            CREATE TABLE dependency_groups (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                dependent_id uuid NOT NULL,
                code varchar(40) NOT NULL,
                semantics varchar(16) NOT NULL CHECK (semantics IN ('ALL', 'ANY', 'THRESHOLD')),
                requirements jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(requirements) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id), UNIQUE (org_id, id, dependent_id), UNIQUE (org_id, dependent_id, code),
                FOREIGN KEY (org_id, dependent_id) REFERENCES entities (org_id, id) ON DELETE RESTRICT
            );

            CREATE UNIQUE INDEX dependency_groups_one_threshold ON dependency_groups (org_id, dependent_id)
                WHERE semantics = 'THRESHOLD';

            CREATE TABLE relationships (
                id uuid PRIMARY KEY,
                org_id uuid NOT NULL REFERENCES organizations ON DELETE RESTRICT,
                type_id uuid NOT NULL,
                provider_id uuid NOT NULL,
                dependent_id uuid NOT NULL,
                group_id uuid,
                pair_limit integer CHECK (pair_limit BETWEEN 0 AND 10000),
                attributes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attributes) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(),
                updated_at timestamptz NOT NULL DEFAULT now(),
                UNIQUE (org_id, id),
                UNIQUE NULLS NOT DISTINCT (org_id, type_id, provider_id, dependent_id, group_id),
                UNIQUE (org_id, group_id, provider_id),
                FOREIGN KEY (org_id, type_id) REFERENCES relationship_types (org_id, id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, provider_id) REFERENCES entities (org_id, id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, dependent_id) REFERENCES entities (org_id, id) ON DELETE RESTRICT,
                FOREIGN KEY (org_id, group_id, dependent_id) REFERENCES dependency_groups (org_id, id, dependent_id) ON DELETE RESTRICT,
                CHECK (provider_id <> dependent_id)
            );

            CREATE INDEX entities_type_index ON entities (org_id, entity_type_id);
            CREATE INDEX relationships_provider_index ON relationships (org_id, provider_id);
            CREATE INDEX relationships_dependent_index ON relationships (org_id, dependent_id);
            CREATE INDEX relationships_group_index ON relationships (org_id, group_id, dependent_id);
            SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE relationships, dependency_groups, relationship_types, entities, entity_types');
    }
};
