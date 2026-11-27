<?php

return [
    'engine' => [
        'url' => env('NEXUS_ENGINE_URL', 'http://127.0.0.1:8001'),
        'token' => env('NEXUS_ENGINE_TOKEN', ''),
        'version' => env('NEXUS_ENGINE_VERSION', '0.1.0'),
        'connect_timeout' => (float) env('NEXUS_ENGINE_CONNECT_TIMEOUT', 0.25),
        'timeout' => (float) env('NEXUS_ENGINE_TIMEOUT', 3.5),
    ],

    'health_admin_ids' => array_map('trim', explode(',', (string) env('NEXUS_HEALTH_ADMIN_IDS', ''))),
];
