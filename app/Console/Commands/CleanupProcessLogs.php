<?php

namespace App\Console\Commands;

use App\Models\ProcessLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CleanupProcessLogs extends Command
{
    protected $signature = 'processlog:cleanup
                            {--days= : Override retention days from config}
                            {--dry-run : Show what would be deleted without actually deleting}';

    protected $description = 'Delete process logs older than the configured retention period';

    public function handle(): int
    {
        $days = $this->option('days') ?? config('processlog.retention_days', 90);
        $dryRun = $this->option('dry-run', false);

        $cutoff = now()->subDays((int) $days);

        $query = ProcessLog::where('created_at', '<', $cutoff);
        $count = $query->count();

        if ($count === 0) {
            $this->info("No process logs older than {$days} days found.");
            return Command::SUCCESS;
        }

        if ($dryRun) {
            $this->warn("[DRY RUN] Would delete {$count} process log(s) older than {$days} days.");
            return Command::SUCCESS;
        }

        $this->info("Deleting {$count} process log(s) older than {$days} days...");
        $query->delete();
        $this->info("Cleanup completed.");

        Log::info('ProcessLog cleanup completed', [
            'deleted_count' => $count,
            'retention_days' => $days,
        ]);

        return Command::SUCCESS;
    }
}
