<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 120);
            $table->string('slug', 120)->unique();
            $table->bigInteger('graph_revision')->default(0);
            $table->timestampTz('created_at')->useCurrent();
            $table->timestampTz('updated_at')->useCurrent();
        });

        DB::statement("ALTER TABLE organizations
            ADD CONSTRAINT organizations_revision_check CHECK (graph_revision >= 0),
            ADD CONSTRAINT organizations_slug_check CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')");

        Schema::create('organization_users', function (Blueprint $table) {
            $table->foreignUuid('org_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('role', 16)->default('owner');
            $table->timestampTz('created_at')->useCurrent();
            $table->primary(['org_id', 'user_id']);
            $table->unique('org_id');
            $table->index(['user_id', 'org_id']);
        });

        DB::statement("ALTER TABLE organization_users ADD CONSTRAINT organization_users_role_check CHECK (role = 'owner')");
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_users');
        Schema::dropIfExists('organizations');
    }
};
