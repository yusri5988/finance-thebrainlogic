<?php

namespace App\Jobs;

use App\Models\ProcessLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Throwable;

class WriteProcessLogJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;

    public $backoff = [5, 15, 30];

    public $maxExceptions = 2;

    protected array $logData;

    public function __construct(array $logData)
    {
        $this->logData = $logData;
    }

    public function handle(): void
    {
        ProcessLog::create($this->logData);
    }

    public function failed(?Throwable $e): void
    {
        Log::error('WriteProcessLogJob failed after retries', [
            'error' => $e?->getMessage(),
            'log_data' => $this->logData,
        ]);
    }
}
