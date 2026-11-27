<?php

namespace App\Http\Controllers;

use App\Services\Simulation\EngineClient;
use Inertia\Inertia;
use Inertia\Response;

class SimulationHealthController extends Controller
{
    public function __invoke(EngineClient $engine): Response
    {
        return Inertia::render('settings/engine', ['health' => $engine->health()]);
    }
}
