<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Simulation\EngineClient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EngineHealthTest extends TestCase
{
    use RefreshDatabase;

    private const TOKEN = 'test-only-engine-token-0000000000000';

    protected function setUp(): void
    {
        parent::setUp();

        config(['nexus.engine.url' => 'http://engine:8001', 'nexus.engine.token' => self::TOKEN]);
        Http::preventStrayRequests();
    }

    public function test_only_provisioned_operators_can_check_the_engine(): void
    {
        Http::fake();
        $route = route('engine.health');

        $this->get($route)->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get($route)->assertForbidden();
        Http::assertNothingSent();
    }

    public function test_admin_receives_only_validated_engine_readiness(): void
    {
        $operator = User::factory()->create();
        config(['nexus.health_admin_ids' => [(string) $operator->id]]);
        Http::fake(['http://engine:8001/health' => Http::response([
            'status' => 'ready', 'engine_version' => '0.1.0', 'schema_versions' => ['1.0'],
        ])]);

        $this->actingAs($operator)->get(route('engine.health'))
            ->assertOk()->assertDontSee(self::TOKEN)
            ->assertInertia(fn (Assert $page) => $page->component('settings/engine')
                ->where('health.status', 'ready')->where('health.engine_version', '0.1.0'));

        Http::assertSent(fn (Request $request) => $request->method() === 'GET'
            && $request->url() === 'http://engine:8001/health'
            && $request->hasHeader('Authorization', 'Bearer '.self::TOKEN));
    }

    public function test_failed_requests_and_invalid_responses_cannot_report_ready(): void
    {
        Http::fake(['http://engine:8001/*' => Http::sequence()
            ->pushStatus(503)
            ->pushFailedConnection()
            ->push('<html>error</html>', 200, ['Content-Type' => 'text/html'])
            ->push('{wrong', 200, ['Content-Type' => 'application/json'])
            ->push(['status' => 'ready', 'engine_version' => '99.0.0', 'schema_versions' => ['1.0']])
            ->push(['status' => 'ready', 'engine_version' => '0.1.0', 'schema_versions' => ['9.0']])
            ->push(['status' => 'ready', 'engine_version' => '0.1.0', 'schema_versions' => ['1.0'], 'secret' => 'redacted'])
            ->push(str_repeat('x', 4097), 200, ['Content-Type' => 'application/json'])
            ->pushStatus(302)]);

        $engine = app(EngineClient::class);
        for ($request = 0; $request < 9; $request++) {
            $this->assertNull($engine->health());
        }
    }

    public function test_missing_service_credential_fails_closed(): void
    {
        Http::fake();
        config(['nexus.engine.token' => '']);

        $this->assertNull(app(EngineClient::class)->health());
        Http::assertNothingSent();
    }
}
