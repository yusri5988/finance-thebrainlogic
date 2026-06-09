import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const levelColors = {
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    error: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const statusColors = {
    start: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    fail: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

export default function ProcessLogs({ logs, filters, modules, highlightLogId }) {
    const [selectedLog, setSelectedLog] = useState(null);
    const [filterForm, setFilterForm] = useState(filters || {});
    const [showFilters, setShowFilters] = useState(false);

    const handleFilterChange = (key, value) => {
        setFilterForm((prev) => ({ ...prev, [key]: value || '' }));
    };

    const applyFilters = () => {
        const params = Object.entries(filterForm).reduce((acc, [key, val]) => {
            if (val) acc[key] = val;
            return acc;
        }, {});
        router.get(route('debug.logs.index'), params, { preserveState: true });
    };

    const clearFilters = () => {
        setFilterForm({});
        router.get(route('debug.logs.index'), {}, { preserveState: true });
    };

    const formatDuration = (ms) => {
        if (!ms) return '-';
        if (ms < 1000) return ms + 'ms';
        return (ms / 1000).toFixed(2) + 's';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Process Logs</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Trace system flows, debug errors, and monitor performance.</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={clearFilters} className="rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                            Clear Filters
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Process Logs" />

            <div className="space-y-4">
                {/* Filter Panel */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm">
                    <button onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center justify-between w-full px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition rounded-xl">
                        <span>Filters</span>
                        <svg className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    {showFilters && (
                    <div className="border-t border-gray-100 dark:border-gray-800 p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Request ID</label>
                            <input type="text" value={filterForm.request_id || ''} onChange={(e) => handleFilterChange('request_id', e.target.value)} placeholder="550e8400-..." className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Module</label>
                            <select value={filterForm.module || ''} onChange={(e) => handleFilterChange('module', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500">
                                <option value="">All</option>
                                {modules.map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Status</label>
                            <select value={filterForm.status || ''} onChange={(e) => handleFilterChange('status', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500">
                                <option value="">All</option>
                                <option value="start">Start</option>
                                <option value="success">Success</option>
                                <option value="fail">Fail</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Level</label>
                            <select value={filterForm.level || ''} onChange={(e) => handleFilterChange('level', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500">
                                <option value="">All</option>
                                <option value="info">Info</option>
                                <option value="warning">Warning</option>
                                <option value="error">Error</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Date From</label>
                            <input type="date" value={filterForm.date_from || ''} onChange={(e) => handleFilterChange('date_from', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Date To</label>
                            <input type="date" value={filterForm.date_to || ''} onChange={(e) => handleFilterChange('date_to', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Search</label>
                            <input type="text" value={filterForm.search || ''} onChange={(e) => handleFilterChange('search', e.target.value)} placeholder="Search message/error..." className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div className="flex items-end">
                            <button onClick={applyFilters} className="w-full rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-500 transition">
                                Apply Filters
                            </button>
                        </div>
                    </div>
                    </div>
                    )}
                </div>

                {/* Log Table */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                    <th className="py-3 px-4">Time</th>
                                    <th className="py-3 px-4">Level</th>
                                    <th className="py-3 px-4">Module</th>
                                    <th className="py-3 px-4">Process</th>
                                    <th className="py-3 px-4">Step</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Duration</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                                {logs.data?.length === 0 ? (
                                    <tr><td colSpan="8" className="py-10 text-center text-gray-400">No logs found.</td></tr>
                                ) : (
                                    logs.data?.map((log) => {
                                        const isHighlighted = highlightLogId && log.id === highlightLogId;
                                        return (
                                            <tr key={log.id}
                                                className={`hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150 cursor-pointer ${isHighlighted ? 'bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-400' : ''}`}
                                                onClick={() => setSelectedLog(selectedLog?.id === log.id ? null : log)}
                                            >
                                                <td className="py-3 px-4 text-xs text-gray-400 font-mono whitespace-nowrap">
                                                    {new Date(log.created_at).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${levelColors[log.level] || levelColors.info}`}>{log.level}</span>
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">{log.module || '-'}</td>
                                                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{log.process}</td>
                                                <td className="py-3 px-4 text-gray-500 dark:text-gray-500">{log.step ? <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{log.step}</code> : '-'}</td>
                                                <td className="py-3 px-4">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[log.status] || statusColors.start}`}>{log.status}</span>
                                                </td>
                                                <td className="py-3 px-4 text-right font-mono text-xs text-gray-500">{formatDuration(log.duration_ms)}</td>
                                                <td className="py-3 px-4 text-right">
                                                    <Link href={route('debug.logs.show', log.id)} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-2 py-1 rounded-lg transition"
                                                        onClick={(e) => e.stopPropagation()}>
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {logs.links && logs.links.length > 3 && (
                        <div className="border-t border-gray-100 dark:border-gray-800 px-4 py-4 flex items-center justify-between">
                            <span className="text-xs text-gray-400">Showing {logs.from || 0} to {logs.to || 0} of {logs.total} logs.</span>
                            <div className="flex gap-1">
                                {logs.links.map((link, idx) => (
                                    <Link key={idx} href={link.url || '#'} dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-2.5 py-1 text-xs font-semibold rounded ${link.active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'} ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Log Detail Panel */}
                {selectedLog && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Log Detail</h3>
                            <span className="text-xs text-gray-400 font-mono">ID: {selectedLog.id}</span>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                            <div><span className="block text-xs font-semibold text-gray-500">Request ID</span><span className="font-mono text-gray-800 dark:text-gray-200 break-all">{selectedLog.request_id}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">Trace ID</span><span className="font-mono text-gray-800 dark:text-gray-200">{selectedLog.trace_id || '-'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">Actor</span><span className="text-gray-800 dark:text-gray-200">{selectedLog.actor_id ? `User #${selectedLog.actor_id}` : 'Guest'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">Endpoint</span><span className="font-mono text-gray-800 dark:text-gray-200">{selectedLog.endpoint || '-'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">Method</span><span className="font-mono text-gray-800 dark:text-gray-200">{selectedLog.method || '-'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">IP Address</span><span className="font-mono text-gray-800 dark:text-gray-200">{selectedLog.ip_address || '-'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">User Agent</span><span className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-[200px] block">{selectedLog.user_agent || '-'}</span></div>
                            <div><span className="block text-xs font-semibold text-gray-500">Environment</span><span className="text-gray-800 dark:text-gray-200">{selectedLog.environment || '-'}</span></div>
                        </div>

                        {selectedLog.message && (
                            <div>
                                <span className="block text-xs font-semibold text-gray-500 mb-1">Message</span>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200">{selectedLog.message}</div>
                            </div>
                        )}

                        {selectedLog.context && Object.keys(selectedLog.context).length > 0 && (
                            <div>
                                <span className="block text-xs font-semibold text-gray-500 mb-1">Context</span>
                                <pre className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-xs text-gray-700 dark:text-gray-300 overflow-x-auto max-h-60 overflow-y-auto">{JSON.stringify(selectedLog.context, null, 2)}</pre>
                            </div>
                        )}

                        {selectedLog.error_message && (
                            <div className="border-t border-red-100 dark:border-red-900/30 pt-4">
                                <h4 className="text-sm font-bold text-red-600 dark:text-red-400 mb-2">Error Details</h4>
                                <div className="space-y-2 text-sm">
                                    <div><span className="font-semibold text-gray-500">Message:</span> <span className="text-red-600 dark:text-red-400">{selectedLog.error_message}</span></div>
                                    {selectedLog.error_code && <div><span className="font-semibold text-gray-500">Code:</span> {selectedLog.error_code}</div>}
                                    {selectedLog.error_class && <div><span className="font-semibold text-gray-500">Class:</span> {selectedLog.error_class}</div>}
                                    {selectedLog.error_file && <div><span className="font-semibold text-gray-500">File:</span> <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{selectedLog.error_file}:{selectedLog.error_line}</code></div>}
                                    {selectedLog.error_function && <div><span className="font-semibold text-gray-500">Function:</span> {selectedLog.error_function}</div>}
                                    {selectedLog.stack_trace && (
                                        <div>
                                            <span className="font-semibold text-gray-500 block mb-1">Stack Trace:</span>
                                            <pre className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-xs text-gray-600 dark:text-gray-400 overflow-x-auto max-h-40 overflow-y-auto">{selectedLog.stack_trace}</pre>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {selectedLog.request_id && (
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                                <Link href={`/debug/logs?request_id=${selectedLog.request_id}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold">
                                    View all logs for this Request ID →
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
