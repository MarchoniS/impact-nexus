<?php

use App\Http\Controllers\DecisionComparisonController;
use App\Http\Controllers\NexusGraphController;
use App\Http\Controllers\NexusSimulationController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\SimulationHealthController;
use App\Http\Middleware\ResolveOrganization;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('auth')->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::get('organizations', [OrganizationController::class, 'index'])->name('organizations.index');
    Route::post('organizations', [OrganizationController::class, 'store'])
        ->middleware('throttle:20,1')->name('organizations.store');

    Route::prefix('organizations/{organization}')->middleware(ResolveOrganization::class)->group(function () {
        Route::post('select', [OrganizationController::class, 'select'])
            ->middleware('throttle:30,1')->name('organizations.select');
        Route::get('graph', [NexusGraphController::class, 'show'])->name('organizations.graph');
        Route::prefix('graph')->middleware('throttle:30,1')->name('organizations.graph.')->group(function () {
            Route::post('catalog', [NexusGraphController::class, 'catalog'])->name('catalog');
            Route::post('demo', [NexusGraphController::class, 'seed'])->name('demo');
            Route::post('entities', [NexusGraphController::class, 'saveEntity'])->name('entity');
            Route::post('relationships', [NexusGraphController::class, 'saveRelationship'])->name('relationship');
            Route::delete('records', [NexusGraphController::class, 'remove'])->name('remove');
        });

        Route::get('simulations', [NexusSimulationController::class, 'index'])->name('organizations.simulations');
        Route::post('simulations', [NexusSimulationController::class, 'store'])
            ->middleware('throttle:studio-run')->name('organizations.simulations.store');
        Route::post('simulations/snapshots', [NexusSimulationController::class, 'capture'])
            ->middleware('throttle:studio-snapshot')->name('organizations.simulations.capture');
        Route::post('simulations/{run}/retry', [NexusSimulationController::class, 'retry'])
            ->middleware('throttle:studio-run')->name('organizations.simulations.retry');
        Route::get('decisions', [DecisionComparisonController::class, 'show'])->name('organizations.decisions');
        Route::post('decisions/{run}/recovery', [DecisionComparisonController::class, 'evaluate'])
            ->middleware('throttle:studio-run')->name('organizations.decisions.evaluate');

        Route::get('settings', [OrganizationController::class, 'edit'])->name('organizations.edit');
        Route::patch('settings', [OrganizationController::class, 'update'])
            ->middleware('throttle:20,1')->name('organizations.update');
    });

    Route::get('settings/engine', SimulationHealthController::class)
        ->middleware(['can:check-engine-health', 'throttle:10,1'])->name('engine.health');
});

require __DIR__.'/settings.php';
