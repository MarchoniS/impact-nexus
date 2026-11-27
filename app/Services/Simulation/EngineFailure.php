<?php

namespace App\Services\Simulation;

use RuntimeException;

class EngineFailure extends RuntimeException
{
    public function __construct(public readonly string $reason)
    {
        parent::__construct($reason);
    }
}
