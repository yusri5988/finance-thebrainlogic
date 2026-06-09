<?php

namespace App\Services;

use App\Models\ProcessLog;
use App\Jobs\WriteProcessLogJob;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class ProcessLogger
{
    protected static ?string $requestId = null;

    protected static ?string $traceId = null;

    protected static array $startTimes = [];

    protected static array $processContext = [];

    public static function setRequestId(?string $requestId): void
    {
        static::$requestId = $requestId;
    }

    public static function getRequestId(): ?string
    {
        return static::$requestId;
    }

    public static function setTraceId(?string $traceId): void
    {
        static::$traceId = $traceId;
    }

    public static function getTraceId(): ?string
    {
        return static::$traceId;
    }

    public static function setProcessContext(string $process, array $context): void
    {
        static::$processContext[$process] = $context;
    }

    public static function start(
        string $module,
        string $process,
        ?string $step = null,
        array $context = [],
    ): ?ProcessLog {
        $key = $module . '@' . $process;
        static::$startTimes[$key] = static::now();

        return static::write('info', $module, $process, $step, 'start', null, $context);
    }

    public static function success(
        string $module,
        string $process,
        ?string $step = null,
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);
        return static::write('info', $module, $process, $step, 'success', null, $context, $duration);
    }

    public static function fail(
        string $module,
        string $process,
        ?string $step = null,
        string $error = '',
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);
        return static::write('warning', $module, $process, $step, 'fail', $error, $context, $duration);
    }

    public static function warning(
        string $module,
        string $process,
        ?string $step = null,
        string $message = '',
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);
        return static::write('warning', $module, $process, $step, 'fail', $message, $context, $duration);
    }

    public static function error(
        string $module,
        string $process,
        ?string $step = null,
        string $error = '',
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);
        return static::write('error', $module, $process, $step, 'fail', $error, $context, $duration);
    }

    public static function completed(
        string $module,
        string $process,
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);
        $mergedContext = array_merge(
            static::$processContext[$module . '@' . $process] ?? [],
            $context,
        );
        unset(static::$processContext[$module . '@' . $process]);

        return static::write('info', $module, $process, null, 'completed', null, $mergedContext, $duration);
    }

    public static function logException(
        string $module,
        string $process,
        ?string $step,
        Throwable $e,
        array $context = [],
    ): ?ProcessLog {
        $duration = static::calcDuration($module, $process);

        return static::write('error', $module, $process, $step, 'fail', $e->getMessage(), $context, $duration, $e);
    }

    public static function reset(): void
    {
        static::$requestId = null;
        static::$traceId = null;
        static::$startTimes = [];
        static::$processContext = [];
    }

    protected static function write(
        string $level,
        string $module,
        string $process,
        ?string $step,
        string $status,
        ?string $message = null,
        array $context = [],
        ?int $duration = null,
        ?Throwable $e = null,
    ): ?ProcessLog {
        if (!config('processlog.enabled', true)) {
            return null;
        }

        try {
            $request = request();
            $context = static::sanitizeContext($context);

            $data = [
                'request_id' => static::$requestId ?? (string) Str::uuid(),
                'trace_id' => static::$traceId,
                'level' => $level,
                'module' => $module,
                'process' => $process,
                'step' => $step,
                'status' => $status,
                'actor_id' => $request?->user()?->id,
                'endpoint' => $request?->path(),
                'method' => $request?->method(),
                'ip_address' => $request?->ip(),
                'user_agent' => $request?->userAgent(),
                'duration_ms' => $duration,
                'message' => $message,
                'context' => $context,
                'environment' => config('processlog.environment', config('app.env')),
            ];

            if ($e) {
                $data['error_message'] = $e->getMessage();
                $data['error_code'] = (string) $e->getCode();
                $data['error_file'] = $e->getFile();
                $data['error_line'] = $e->getLine();
                $data['error_class'] = get_class($e);
                $data['error_function'] = debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 3)[2]['function'] ?? null;
                $data['stack_trace'] = $e->getTraceAsString();
            }

            if (config('processlog.async', true)) {
                dispatch(new WriteProcessLogJob($data));
                return null;
            }

            return ProcessLog::create($data);
        } catch (Throwable $logError) {
            Log::warning('ProcessLogger failed to write log: ' . $logError->getMessage(), [
                'module' => $module,
                'process' => $process,
            ]);

            return null;
        }
    }

    protected static function sanitizeContext(array $context): array
    {
        $sensitiveKeys = config('processlog.sensitive_keys', []);
        $maxSize = config('processlog.max_context_size', 4096);

        $result = [];
        foreach ($context as $key => $value) {
            if (in_array(strtolower((string) $key), $sensitiveKeys)) {
                $result[$key] = '[REDACTED]';
                continue;
            }
            $result[$key] = $value;
        }

        $encoded = json_encode($result);
        if ($encoded !== false && strlen($encoded) > $maxSize) {
            return ['_truncated' => true, '_original_size' => strlen($encoded)];
        }

        return $result;
    }

    protected static function calcDuration(string $module, string $process): ?int
    {
        $key = $module . '@' . $process;
        if (isset(static::$startTimes[$key])) {
            return (int) round((static::now() - static::$startTimes[$key]) * 1000);
        }

        return null;
    }

    protected static function now(): float
    {
        return microtime(true);
    }
}
