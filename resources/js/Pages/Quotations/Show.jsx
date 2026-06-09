import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

const STATUS_COLORS = {
    Draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    Sent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    Approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    Converted: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function Show({ quotation }) {
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    const handleConvert = () => {
        if (confirm(`Convert quotation "${quotation.quotation_number}" to Invoice?\n\nA new invoice will be created with all items from this quotation.`)) {
            router.post(route('quotations.convert', quotation.id));
        }
    };

    const handleDelete = () => {
        if (confirm(`Delete quotation "${quotation.quotation_number}"? This action cannot be undone.`)) {
            router.delete(route('quotations.destroy', quotation.id));
        }
    };

    const isExpired = quotation.status !== 'Converted' && new Date(quotation.valid_until) < new Date();

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100 font-mono">
                                {quotation.quotation_number}
                            </h2>
                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[quotation.status]}`}>
                                {quotation.status}
                            </span>
                            {isExpired && (
                                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                    Expired
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Quotation for <strong>{quotation.customer_name}</strong>
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {quotation.status !== 'Converted' && (
                            <button
                                onClick={handleConvert}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                Convert to Invoice
                            </button>
                        )}
                        <a
                            href={route('quotations.download', quotation.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            PDF
                        </a>
                        {['Draft', 'Sent'].includes(quotation.status) && (
                            <Link
                                href={route('quotations.edit', quotation.id)}
                                className="inline-flex items-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition"
                            >
                                Edit
                            </Link>
                        )}
                        {quotation.status !== 'Converted' && (
                            <button
                                onClick={handleDelete}
                                className="inline-flex items-center rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 px-4 py-2 text-sm font-semibold transition"
                            >
                                Delete
                            </button>
                        )}
                        <Link href={route('quotations.index')} className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">
                            ← List
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={quotation.quotation_number} />

            <div className="max-w-5xl mx-auto space-y-6">
                {/* Converted Notice */}
                {quotation.status === 'Converted' && (
                    <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4 flex items-center gap-3">
                        <svg className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-sm text-purple-700 dark:text-purple-300">
                            This quotation has been converted to Invoice. See the <Link href={route('invoices.index')} className="font-bold underline">Invoices</Link> section for more information.
                        </p>
                    </div>
                )}

                {/* Header Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Client Information</h3>
                        <p className="font-bold text-gray-900 dark:text-gray-100 text-lg">{quotation.customer_name}</p>
                        {quotation.customer_email && <p className="text-sm text-gray-500 mt-1">{quotation.customer_email}</p>}
                        {quotation.customer_address && <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">{quotation.customer_address}</p>}
                    </div>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Quotation Details</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Quotation No.</span>
                                <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{quotation.quotation_number}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Issue Date</span>
                                <span className="font-semibold">{new Date(quotation.issue_date).toLocaleDateString('ms-MY')}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Valid Until</span>
                                <span className={`font-semibold ${isExpired ? 'text-red-500' : 'text-gray-900 dark:text-gray-100'}`}>
                                    {new Date(quotation.valid_until).toLocaleDateString('ms-MY')}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h3 className="font-bold text-gray-900 dark:text-gray-100">Service Items</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-bold text-gray-400 uppercase">
                                    <th className="py-3 px-6 text-left">Description</th>
                                    <th className="py-3 px-6 text-center">Quantity</th>
                                    <th className="py-3 px-6 text-right">Unit Price (RM)</th>
                                    <th className="py-3 px-6 text-right">Total (RM)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {quotation.items?.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition">
                                        <td className="py-4 px-6 text-gray-800 dark:text-gray-200">{item.description}</td>
                                        <td className="py-4 px-6 text-center text-gray-600 dark:text-gray-400">{item.quantity}</td>
                                        <td className="py-4 px-6 text-right font-mono text-gray-600 dark:text-gray-400">{fmt(item.unit_price)}</td>
                                        <td className="py-4 px-6 text-right font-mono font-bold text-gray-900 dark:text-gray-100">{fmt(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary */}
                    <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                        <div className="w-64 space-y-2 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Subtotal</span>
                                <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">{fmt(quotation.subtotal)}</span>
                            </div>
                            {parseFloat(quotation.tax_rate) > 0 && (
                                <div className="flex justify-between text-gray-500">
                                    <span>SST ({quotation.tax_rate}%)</span>
                                    <span className="font-mono font-semibold">{fmt(quotation.tax_amount)}</span>
                                </div>
                            )}
                            {parseFloat(quotation.discount) > 0 && (
                                <div className="flex justify-between text-gray-500">
                                    <span>Discount</span>
                                    <span className="font-mono font-semibold text-red-500">- {fmt(quotation.discount)}</span>
                                </div>
                            )}
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between items-center">
                                <span className="font-bold text-gray-900 dark:text-gray-100">Net Total</span>
                                <span className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400">{fmt(quotation.total_amount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                {quotation.notes && (
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes & Terms</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">{quotation.notes}</p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
