import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ metrics, expenses_by_category, latest_transactions, chart_data }) {
    // Format currency to MYR
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    };

    // Calculate maximum value for chart scaling
    const maxVal = Math.max(
        ...chart_data.map(d => Math.max(d.sales, d.expenses)),
        1000
    );

    const chartWidth = 600;
    const chartHeight = 200;

    // Helper to generate smooth cubic bezier path for charts
    const getCurvePath = (data, key) => {
        if (!data || data.length === 0) return '';
        const points = data.map((item, idx) => {
            const x = (chartWidth / Math.max(data.length - 1, 1)) * idx;
            const val = item[key] || 0;
            // 35px safety padding top, 40px safety padding bottom
            const y = chartHeight - ((val / maxVal) * (chartHeight - 75)) - 40;
            return { x, y };
        });

        if (points.length === 1) {
            return `M 0 ${points[0].y} L ${chartWidth} ${points[0].y}`;
        }

        let path = `M ${points[0].x} ${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            // Control points for smooth bezier curvature
            const cpX1 = p0.x + (p1.x - p0.x) / 3;
            const cpY1 = p0.y;
            const cpX2 = p0.x + 2 * (p1.x - p0.x) / 3;
            const cpY2 = p1.y;
            path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
        }
        return path;
    };

    // Helper to generate the filled area under the curve
    const getAreaPath = (data, key) => {
        const linePath = getCurvePath(data, key);
        if (!linePath) return '';
        const lastX = chartWidth;
        return `${linePath} L ${lastX} ${chartHeight - 30} L 0 ${chartHeight - 30} Z`;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Financial Summary
                            </h2>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Real-time monitoring system for IT company sales, expenses and cash flow.
                        </p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Link
                            href={route('expenses.create')}
                            className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/10 hover:bg-rose-500 hover:shadow-rose-500/20 active:scale-[0.98] transition-all duration-200 gap-1.5 flex-1 sm:flex-none sm:w-40 whitespace-nowrap"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            New Expense
                        </Link>
                        <Link
                            href={route('invoices.create')}
                            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/10 hover:bg-blue-500 hover:shadow-blue-500/20 active:scale-[0.98] transition-all duration-200 gap-1.5 flex-1 sm:flex-none sm:w-40 whitespace-nowrap"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            New Invoice
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Financial Dashboard" />

            {/* KPI Cards Section */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {/* Total Sales Card */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Sales</span>
                        <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {formatCurrency(metrics.total_sales)}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-450 dark:text-slate-400">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">Active Ledger</span>
                        <span>• Includes invoices & direct sales</span>
                    </div>
                </div>

                {/* Total Expenses Card */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Expenses</span>
                        <div className="h-10 w-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {formatCurrency(metrics.total_expenses)}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-450 dark:text-slate-400">
                        <span className="font-semibold text-rose-600 dark:text-rose-400">Outflow</span>
                        <span>• Cloud, hosting, utilities & salaries</span>
                    </div>
                </div>

                {/* Net Profit Card */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Net Profit</span>
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${metrics.net_profit >= 0 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className={`mt-4 text-3xl font-extrabold tracking-tight ${metrics.net_profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-650 dark:text-rose-400'}`}>
                        {formatCurrency(metrics.net_profit)}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-450 dark:text-slate-400">
                        <span className={`font-semibold ${metrics.net_profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-650 dark:text-red-400'}`}>
                            {metrics.net_profit >= 0 ? 'Positive' : 'Deficit'}
                        </span>
                        <span>• Current net cash flow</span>
                    </div>
                </div>

                {/* Accounts Receivable Card */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Receivables</span>
                        <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-amber-600 dark:text-amber-500">
                        {formatCurrency(metrics.accounts_receivable)}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-450 dark:text-slate-400">
                        <span className="font-semibold text-amber-650 dark:text-amber-500">Important</span>
                        <span>• Unpaid invoices</span>
                    </div>
                </div>
            </div>

            {/* Visualizer & Breakdown Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Trend Chart (Curved SVG Line & Area Chart) */}
                <div className="lg:col-span-2 rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Monthly Financial Flow</h3>
                            <p className="text-xs text-slate-500">Comparative performance of sales vs expenses</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-semibold">
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <span className="h-2.5 w-2.5 rounded-full bg-blue-500 inline-block"></span>
                                <span>Sales</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <span className="h-2.5 w-2.5 rounded-full bg-rose-500 inline-block"></span>
                                <span>Expenses</span>
                            </div>
                        </div>
                    </div>

                    {chart_data.length === 0 ? (
                        <div className="flex h-56 items-center justify-center text-slate-400 dark:text-slate-500 text-sm">
                            No trend data records. Enter invoice or expense data to begin.
                        </div>
                    ) : (
                        <div className="relative">
                            {/* Curved Chart Visualization */}
                            <div className="w-full overflow-x-auto min-h-[220px]">
                                <div className="min-w-[600px] select-none relative">
                                    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-56 overflow-visible">
                                        <defs>
                                            {/* Gradients */}
                                            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.00" />
                                            </linearGradient>
                                            <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.00" />
                                            </linearGradient>
                                        </defs>

                                        {/* Horizontal Guide lines */}
                                        <line x1="0" y1={((chartHeight - 75) * 0) + 35} x2={chartWidth} y2={((chartHeight - 75) * 0) + 35} stroke="rgba(148, 163, 184, 0.08)" strokeDasharray="3 3" />
                                        <line x1="0" y1={((chartHeight - 75) * 0.33) + 35} x2={chartWidth} y2={((chartHeight - 75) * 0.33) + 35} stroke="rgba(148, 163, 184, 0.08)" strokeDasharray="3 3" />
                                        <line x1="0" y1={((chartHeight - 75) * 0.66) + 35} x2={chartWidth} y2={((chartHeight - 75) * 0.66) + 35} stroke="rgba(148, 163, 184, 0.08)" strokeDasharray="3 3" />
                                        <line x1="0" y1={chartHeight - 40} x2={chartWidth} y2={chartHeight - 40} stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1.5" />

                                        {/* Filled Area paths */}
                                        <path d={getAreaPath(chart_data, 'sales')} fill="url(#salesGradient)" />
                                        <path d={getAreaPath(chart_data, 'expenses')} fill="url(#expensesGradient)" />

                                        {/* Smooth lines */}
                                        <path d={getCurvePath(chart_data, 'sales')} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                                        <path d={getCurvePath(chart_data, 'expenses')} fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />

                                        {/* Points and Hover zones */}
                                        {chart_data.map((item, idx) => {
                                            const x = (chartWidth / Math.max(chart_data.length - 1, 1)) * idx;
                                            const salesY = chartHeight - ((item.sales / maxVal) * (chartHeight - 75)) - 40;
                                            const expensesY = chartHeight - ((item.expenses / maxVal) * (chartHeight - 75)) - 40;

                                            return (
                                                <g key={idx}>
                                                    {/* Sales dot */}
                                                    <circle cx={x} cy={salesY} r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                                                    
                                                    {/* Expenses dot */}
                                                    <circle cx={x} cy={expensesY} r="4.5" fill="#f43f5e" stroke="#fff" strokeWidth="1.5" />

                                                    {/* Label X-axis */}
                                                    <text
                                                        x={x}
                                                        y={chartHeight - 15}
                                                        textAnchor="middle"
                                                        className="text-[11px] font-semibold fill-slate-400 dark:fill-slate-500 font-sans"
                                                    >
                                                        {item.month}
                                                    </text>
                                                </g>
                                            );
                                        })}
                                    </svg>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Expense Breakdown Card */}
                <div className="rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-slate-950 dark:text-white">IT Expense Breakdown</h3>
                        <p className="text-xs text-slate-500 mb-6">Cost distribution analysis by operational category.</p>
                    </div>

                    {expenses_by_category.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-slate-500 text-sm py-12">
                            No expenses recorded.
                        </div>
                    ) : (
                        <div className="space-y-4 flex-1 justify-center flex flex-col">
                            {expenses_by_category.map((item, idx) => {
                                const pct = metrics.total_expenses > 0 ? (item.total / metrics.total_expenses) * 100 : 0;
                                // Elegant gradient palettes for bars
                                const gradients = [
                                    'from-blue-500 to-indigo-650',
                                    'from-rose-500 to-red-650',
                                    'from-amber-400 to-orange-550',
                                    'from-emerald-450 to-teal-600',
                                ];
                                const gradient = gradients[idx % gradients.length];

                                return (
                                    <div key={idx} className="space-y-1.5">
                                        <div className="flex justify-between text-xs font-semibold">
                                            <span className="text-slate-650 dark:text-slate-400">{item.category}</span>
                                            <span className="text-slate-900 dark:text-white font-mono">
                                                {formatCurrency(item.total)} ({Math.round(pct)}%)
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-6 flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-medium">Total Operating Gross</span>
                        <span className="text-slate-850 dark:text-slate-355 font-bold font-mono">
                            {formatCurrency(metrics.total_expenses)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Latest Transactions Table */}
            <div className="rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-slate-950 dark:text-white">Latest Ledger Flow</h3>
                        <p className="text-xs text-slate-500">List of 5 latest financial documents entered into the system.</p>
                    </div>
                    <div className="flex gap-2">
                        <Link
                            href={route('invoices.index')}
                            className="inline-flex items-center rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            All Invoices
                        </Link>
                        <Link
                            href={route('receipts.index')}
                            className="inline-flex items-center rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            All Receipts
                        </Link>
                    </div>
                </div>

                <div className="overflow-x-auto -mx-6 sm:mx-0">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-950/20">
                                <th className="py-3.5 px-6">Document Type</th>
                                <th className="py-3.5 px-4">Reference No.</th>
                                <th className="py-3.5 px-4">Client / Vendor</th>
                                <th className="py-3.5 px-4">Issue Date</th>
                                <th className="py-3.5 px-4">Document Status</th>
                                <th className="py-3.5 px-6 text-right">Transaction Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-300">
                            {latest_transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                                        No transactions recorded at this time.
                                    </td>
                                </tr>
                            ) : (
                                latest_transactions.map((txn, idx) => {
                                    const isExpense = txn.type === 'Expense';
                                    const isInvoice = txn.type === 'Invoice';
                                    
                                    let statusBg = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
                                    if (txn.status === 'Paid' || txn.status === 'Received') {
                                        statusBg = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400';
                                    } else if (txn.status === 'Unpaid' || txn.status === 'Pending') {
                                        statusBg = 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400';
                                    } else if (txn.status === 'Overdue') {
                                        statusBg = 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450';
                                    }

                                    // Custom visual symbols for document types
                                    return (
                                        <tr key={idx} className="text-sm hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isExpense ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600' : isInvoice ? 'bg-violet-50 dark:bg-violet-950/20 text-violet-600' : 'bg-blue-50 dark:bg-blue-950/20 text-blue-600'}`}>
                                                        {isExpense ? (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 17l-4 4m0 0l-4-4m4 4V3" />
                                                            </svg>
                                                        ) : isInvoice ? (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                        {txn.type === 'Invoice' ? 'Sales Invoice' : txn.type === 'Expense' ? 'Expense Record' : 'Direct Sales'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                                {txn.ref}
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex items-center justify-center text-slate-500">
                                                        {txn.party ? txn.party.charAt(0).toUpperCase() : 'C'}
                                                    </div>
                                                    <span className="font-medium text-slate-750 dark:text-slate-300">
                                                        {txn.party}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-slate-500 font-medium">
                                                {new Date(txn.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ${statusBg}`}>
                                                    <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5"></span>
                                                    {txn.status}
                                                </span>
                                            </td>
                                            <td className={`py-4 px-6 text-right font-extrabold font-mono text-base ${isExpense ? 'text-rose-600 dark:text-rose-455' : 'text-blue-600 dark:text-blue-455'}`}>
                                                {isExpense ? '-' : ''}{formatCurrency(Math.abs(txn.amount))}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
