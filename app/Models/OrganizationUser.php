<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class OrganizationUser extends Pivot
{
    public const OWNER = 'owner';

    protected $table = 'organization_users';
}
