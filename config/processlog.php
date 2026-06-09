<?php

return [
    'enabled' => env('PROCESS_LOG_ENABLED', true),

    'retention_days' => env('PROCESS_LOG_RETENTION_DAYS', 90),

    'max_context_size' => 4096,

    'async' => env('PROCESS_LOG_ASYNC', false),

    'log_sensitive_data' => false,

    'sensitive_keys' => [
        'password',
        'password_confirmation',
        'current_password',
        'token',
        'api_key',
        'secret',
        'remember_token',
        'app_key',
        'private_key',
        'access_token',
        'refresh_token',
    ],

    'environment' => env('APP_ENV', 'production'),
];
