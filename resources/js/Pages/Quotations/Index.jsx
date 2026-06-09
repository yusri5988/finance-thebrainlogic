import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const STATUS_COLORS = {
    Draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    Sent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    Approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    Converted: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function Index({ quotations, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('quotations.index'), { search, status }, { preserveState: true, replace: true });
    };

    const handleDelete = (q) => {
        if (q.status === 'Converted') {
            alert('Quotations that have been converted to invoices cannot be deleted.');
            return;
        }
        if (confirm(`Delete quotation "${q.quotation_number}"?`)) {
            router.delete(route('quotations.destroy', q.id));
        }
    };

    const handleConvert = (q) => {
        if (confirm(`Convert quotation "${q.quotation_number}" to Invoice?\n\nThis action cannot be undone.`)) {
            router.post(route('quotations.convert', q.id));
        }
    };

    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Quotations</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage all quotations. Approve and convert directly to Invoices.</p>
                    </div>
                    <Link href={route('quotations.create')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition">
                        + Create Quotation
                    </Link>
                </div>
            }
        >
            <Head title="Quotations" />

            {/* Filters */}
            <form onSubmit={handleSearch} className="mb-4 flex flex-col sm:flex-row gap-2">
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search Quotation No. or Client..."
                    className="flex-1 rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-sm shadow-sm"
                />
                <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-sm shadow-sm"
                >
                    <option value="">All Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent</option>
                    <option value="Approved">Approved</option>
                    <option value="Converted">Converted</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <button type="submit" className="rounded-lg bg-gray-800 dark:bg-gray-700 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700 transition">Search</button>
                {(filters?.search || filters?.status) && (
                    <Link href={route('quotations.index')} className="rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition">Reset</Link>
                )}
            </form>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Quotation No.</th>
                                <th className="py-3.5 px-6">Client</th>
                                <th className="py-3.5 px-6">Issue Date</th>
                                <th className="py-3.5 px-6">Valid Until</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Amount (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {quotations.data.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <span>No quotations. Click &quot;+ Create Quotation&quot; to start.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                quotations.data.map((q) => {
                                    const isExpired = q.status !== 'Converted' && new Date(q.valid_until) < new Date();
                                    return (
                                        <tr key={q.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition">
                                            <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">
                                                <Link href={route('quotations.show', q.id)} className="hover:text-blue-600 dark:hover:text-blue-400 transition">
                                                    {q.quotation_number}
                                                </Link>
                                            </td>
                                            <td className="py-4 px-6 font-semibold text-gray-800 dark:text-gray-200">{q.customer_name}</td>
                                            <td className="py-4 px-6 text-gray-500">{new Date(q.issue_date).toLocaleDateString('ms-MY')}</td>
                                            <td className="py-4 px-6">
                                                <span className={isExpired ? 'text-red-500 font-semibold' : 'text-gray-500'}>
                                                    {new Date(q.valid_until).toLocaleDateString('ms-MY')}
                                                    {isExpired && ' (Expired)'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[q.status] || STATUS_COLORS.Draft}`}>
                                                    {q.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right font-mono font-bold text-gray-900 dark:text-gray-100">
                                                {fmt(q.total_amount)}
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                                    <Link href={route('quotations.show', q.id)} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1.5 rounded-lg transition">
                                                        View
                                                    </Link>
                                                    {q.status !== 'Converted' && (
                                                        <button onClick={() => handleConvert(q)} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1.5 rounded-lg transition">
                                                            → Invoice
                                                        </button>
                                                    )}
                                                    {['Draft', 'Sent'].includes(q.status) && (
                                                        <Link href={route('quotations.edit', q.id)} className="text-xs bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold px-2.5 py-1.5 rounded-lg transition">
                                                            Edit
                                                        </Link>
                                                    )}
                                                    {q.status !== 'Converted' && (
                                                        <button onClick={() => handleDelete(q)} className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg transition">
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {quotations.links && quotations.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">Showing {quotations.from || 0} to {quotations.to || 0} of {quotations.total} quotations.</span>
                        <div className="flex gap-1">
                            {quotations.links.map((link, idx) => (
                                <Link key={idx} href={link.url || '#'} dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1 text-xs font-semibold rounded ${link.active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'} ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
