<?php

namespace App\Http\Middleware;

use App\Services\ProcessLogger;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class ProcessLoggingMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $requestId = $request->header('X-Request-Id') ?? (string) Str::uuid();

        ProcessLogger::setRequestId($requestId);

        ProcessLogger::start('HTTP', 'RequestHandling', 'incoming', [
            'uri' => $request->fullUrl(),
            'method' => $request->method(),
        ]);

        $startTime = microtime(true);

        $response = $next($request);

        $duration = (int) round((microtime(true) - $startTime) * 1000);

        ProcessLogger::completed('HTTP', 'RequestHandling', [
            'status_code' => $response->getStatusCode(),
            'uri' => $request->fullUrl(),
            'method' => $request->method(),
        ]);

        if (!$response->headers->has('X-Request-Id')) {
            $response->headers->set('X-Request-Id', $requestId);
        }

        return $response;
    }
}
