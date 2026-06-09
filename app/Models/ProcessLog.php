<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProcessLog extends Model
{
    protected $fillable = [
        'request_id',
        'trace_id',
        'level',
        'module',
        'process',
        'step',
        'status',
        'actor_id',
        'related_type',
        'related_id',
        'endpoint',
        'method',
        'ip_address',
        'user_agent',
        'duration_ms',
        'message',
        'context',
        'error_message',
        'error_code',
        'error_file',
        'error_line',
        'error_class',
        'error_function',
        'stack_trace',
        'environment',
    ];

    protected function casts(): array
    {
        return [
            'context' => 'array',
            'duration_ms' => 'integer',
            'error_line' => 'integer',
            'related_id' => 'integer',
            'actor_id' => 'integer',
        ];
    }

    public function scopeByRequest($query, string $requestId)
    {
        return $query->where('request_id', $requestId);
    }

    public function scopeByTrace($query, ?string $traceId)
    {
        return $query->where('trace_id', $traceId);
    }

    public function scopeByModule($query, string $module)
    {
        return $query->where('module', $module);
    }

    public function scopeByProcess($query, string $process)
    {
        return $query->where('process', $process);
    }

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByLevel($query, string $level)
    {
        return $query->where('level', $level);
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'fail');
    }

    public function scopeErrors($query)
    {
        return $query->where('level', 'error');
    }

    public function scopeByActor($query, int $actorId)
    {
        return $query->where('actor_id', $actorId);
    }

    public function scopeByEndpoint($query, string $endpoint)
    {
        return $query->where('endpoint', $endpoint);
    }

    public function scopeDateRange($query, string $from, string $to)
    {
        return $query->whereBetween('created_at', [$from, $to]);
    }
}
