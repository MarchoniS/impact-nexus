<?php

namespace App\Services\Simulation;

use GuzzleHttp\Exception\TransferException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use JsonException;
use RuntimeException;

class EngineClient
{
    private const MAX_HEALTH_BYTES = 4096;

    /** @return array{status: 'ready', engine_version: string, schema_versions: list<string>}|null */
    public function health(): ?array
    {
        $baseUrl = config()->string('nexus.engine.url');
        $token = config()->string('nexus.engine.token');
        $version = config()->string('nexus.engine.version');
        $uri = parse_url($baseUrl);

        if (! is_array($uri)
            || ! in_array($uri['scheme'] ?? '', ['http', 'https'], true)
            || empty($uri['host'])
            || isset($uri['user']) || isset($uri['pass']) || isset($uri['query']) || isset($uri['fragment'])
            || preg_match('/\A[A-Za-z0-9._~-]{32,256}\z/', $token) !== 1
            || $version === '') {
            return $this->unavailable('invalid_configuration');
        }

        try {
            $response = Http::acceptJson()->withToken($token)
                ->withoutRedirecting()
                ->connectTimeout(config()->float('nexus.engine.connect_timeout'))
                ->timeout(config()->float('nexus.engine.timeout'))
                ->withOptions([
                    'on_headers' => static function ($response): void {
                        if ((int) $response->getHeaderLine('Content-Length') > self::MAX_HEALTH_BYTES) {
                            throw new RuntimeException('Engine health response exceeds its size limit.');
                        }
                    },
                    'progress' => static function (int $total, int $downloaded): void {
                        if ($downloaded > self::MAX_HEALTH_BYTES) {
                            throw new RuntimeException('Engine health response exceeds its size limit.');
                        }
                    },
                ])
                ->get(rtrim($baseUrl, '/').'/health');

            if ($response->status() !== 200) {
                return $this->unavailable('http_failure');
            }

            $type = strtolower(trim(explode(';', $response->header('Content-Type'), 2)[0]));
            $body = $response->body();

            if ($type !== 'application/json' || strlen($body) > self::MAX_HEALTH_BYTES) {
                return $this->unavailable('invalid_response');
            }

            $payload = json_decode($body, true, 8, JSON_THROW_ON_ERROR);
        } catch (ConnectionException|TransferException|JsonException|RuntimeException) {
            return $this->unavailable('request_failed');
        }

        if (! is_array($payload)
            || count($payload) !== 3
            || ($payload['status'] ?? null) !== 'ready'
            || ($payload['engine_version'] ?? null) !== $version
            || ($payload['schema_versions'] ?? null) !== ['1.0']) {
            return $this->unavailable('incompatible_response');
        }

        return [
            'status' => 'ready',
            'engine_version' => $version,
            'schema_versions' => ['1.0'],
        ];
    }

    private function unavailable(string $reason): null
    {
        Log::warning('Nexus Engine readiness failed', ['reason' => $reason]);

        return null;
    }
}
