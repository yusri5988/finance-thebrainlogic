<?php

namespace App\Http\Controllers;

use App\Models\ProcessLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProcessLogController extends Controller
{
    public function index(Request $request): Response
    {
        $query = ProcessLog::query();

        if ($request->filled('request_id')) {
            $query->byRequest($request->request_id);
        }

        if ($request->filled('trace_id')) {
            $query->byTrace($request->trace_id);
        }

        if ($request->filled('module')) {
            $query->byModule($request->module);
        }

        if ($request->filled('process')) {
            $query->byProcess($request->process);
        }

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        if ($request->filled('level')) {
            $query->byLevel($request->level);
        }

        if ($request->filled('actor_id')) {
            $query->byActor($request->actor_id);
        }

        if ($request->filled('endpoint')) {
            $query->byEndpoint($request->endpoint);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('message', 'like', "%{$search}%")
                  ->orWhere('error_message', 'like', "%{$search}%")
                  ->orWhere('process', 'like', "%{$search}%")
                  ->orWhere('step', 'like', "%{$search}%");
            });
        }

        $logs = $query->orderByDesc('created_at')
            ->paginate(25)
            ->withQueryString();

        $modules = ProcessLog::select('module')->distinct()->whereNotNull('module')->pluck('module');

        return Inertia::render('Debug/ProcessLogs', [
            'logs' => $logs,
            'filters' => $request->only([
                'request_id', 'trace_id', 'module', 'process',
                'status', 'level', 'actor_id', 'endpoint',
                'date_from', 'date_to', 'search',
            ]),
            'modules' => $modules,
        ]);
    }

    public function show(ProcessLog $log): Response
    {
        return Inertia::render('Debug/ProcessLogs', [
            'logs' => ProcessLog::where('request_id', $log->request_id)
                ->orderBy('created_at')
                ->paginate(100),
            'filters' => [],
            'modules' => collect(),
            'highlightLogId' => $log->id,
        ]);
    }
}
