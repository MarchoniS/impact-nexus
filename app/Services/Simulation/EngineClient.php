<?php

namespace App\Services\Simulation;

use GuzzleHttp\Exception\TransferException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use JsonException;
use RuntimeException;
use stdClass;

class EngineClient
{
    private const MAX_HEALTH_BYTES = 4096;

    private const MAX_RESULT_BYTES = 4_194_304;

    /** @return array{status: 'ready', engine_version: string, schema_versions: list<string>}|null */
    public function health(): ?array
    {
        try {
            $response = $this->request(self::MAX_HEALTH_BYTES)->get($this->baseUrl().'/health');
            if ($response->status() !== 200) {
                return $this->unavailable('http_failure');
            }
            $payload = $this->decode($response, self::MAX_HEALTH_BYTES);
        } catch (ConnectionException|TransferException|JsonException|RuntimeException) {
            return $this->unavailable('request_failed');
        }

        $version = config()->string('nexus.engine.version');
        if (count(get_object_vars($payload)) !== 3
            || ($payload->status ?? null) !== 'ready'
            || ($payload->engine_version ?? null) !== $version
            || ($payload->schema_versions ?? null) !== ['1.0']) {
            return $this->unavailable('incompatible_response');
        }

        return ['status' => 'ready', 'engine_version' => $version, 'schema_versions' => ['1.0']];
    }

    /** @param array<string, mixed> $payload */
    public function simulate(array $payload, ResultContract $contract): stdClass
    {
        $data = $this->compute('/v1/simulate', $payload);
        $contract->verify($data, $payload);

        return $data;
    }

    /** @param array<string, mixed> $payload */
    public function recover(array $payload, ResultContract $contract, stdClass $shortage): stdClass
    {
        $data = $this->compute('/v1/recovery/evaluate', $payload);
        $contract->verifyRecovery($data, $payload, $shortage);

        return $data;
    }

    /** @param array<string, mixed> $payload */
    private function compute(string $endpoint, array $payload): stdClass
    {
        try {
            $response = $this->request(self::MAX_RESULT_BYTES)
                ->withBody(CanonicalJson::encode($payload), 'application/json')
                ->post($this->baseUrl().$endpoint);
            $data = $this->decode($response, self::MAX_RESULT_BYTES);

            if ($response->status() !== 200) {
                $allowed = [
                    'invalid_input', 'unsupported_rule', 'unsupported_cycle', 'unsupported_allocation_feedback',
                    'version_mismatch', 'payload_too_large', 'result_too_large', 'deadline_exceeded', 'engine_busy',
                ];
                $reason = $data->code ?? null;
                throw new EngineFailure(is_string($reason) && in_array($reason, $allowed, true) ? $reason : 'engine_unavailable');
            }

            return $data;
        } catch (EngineFailure $failure) {
            throw $failure;
        } catch (JsonException) {
            throw new EngineFailure('invalid_response');
        } catch (ConnectionException|TransferException|RuntimeException) {
            throw new EngineFailure('engine_unavailable');
        }
    }

    private function baseUrl(): string
    {
        $url = config()->string('nexus.engine.url');
        $uri = parse_url($url);

        if (! is_array($uri)
            || ! in_array($uri['scheme'] ?? '', ['http', 'https'], true)
            || empty($uri['host'])
            || isset($uri['user']) || isset($uri['pass']) || isset($uri['query']) || isset($uri['fragment'])) {
            throw new EngineFailure('invalid_configuration');
        }

        return rtrim($url, '/');
    }

    private function request(int $maximumBytes): PendingRequest
    {
        $token = config()->string('nexus.engine.token');
        if (preg_match('/\A[A-Za-z0-9._~-]{32,256}\z/', $token) !== 1) {
            throw new EngineFailure('invalid_configuration');
        }

        return Http::acceptJson()->withToken($token)
            ->withoutRedirecting()
            ->connectTimeout(config()->float('nexus.engine.connect_timeout'))
            ->timeout(config()->float('nexus.engine.timeout'))
            ->withOptions([
                'on_headers' => static function ($response) use ($maximumBytes): void {
                    if ((int) $response->getHeaderLine('Content-Length') > $maximumBytes) {
                        throw new RuntimeException('Engine response exceeds its size limit.');
                    }
                },
                'progress' => static function (int $total, int $downloaded) use ($maximumBytes): void {
                    if ($downloaded > $maximumBytes) {
                        throw new RuntimeException('Engine response exceeds its size limit.');
                    }
                },
            ]);
    }

    private function decode(Response $response, int $limit): stdClass
    {
        $type = strtolower(trim(explode(';', $response->header('Content-Type'), 2)[0]));
        if ($type !== 'application/json' || strlen($response->body()) > $limit) {
            throw new EngineFailure('invalid_response');
        }

        $data = json_decode($response->body(), false, 24, JSON_THROW_ON_ERROR);
        if (! $data instanceof stdClass) {
            throw new EngineFailure('invalid_response');
        }

        return $data;
    }

    private function unavailable(string $reason): null
    {
        Log::warning('Nexus Engine readiness failed', ['reason' => $reason]);

        return null;
    }
}
