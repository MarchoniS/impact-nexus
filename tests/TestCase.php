<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $config = $app['config'];

        if (! $app->environment('testing') || $config->get('database.default') !== 'pgsql_testing'
            || ! in_array($config->get('database.connections.pgsql_testing.host'), ['127.0.0.1', '::1', 'localhost'], true)
            || $config->get('database.connections.pgsql_testing.database') !== 'impact_nexus_test'
            || $config->get('database.connections.pgsql_testing.username') !== 'impact_nexus_test') {
            throw new RuntimeException('Tests require a loopback impact_nexus_test database and the dedicated impact_nexus_test role.');
        }

        return $app;
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
