import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ receipts }) {
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                        Payment Receipts
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        List of official receipts generated for payments received from clients.
                    </p>
                </div>
            }
        >
            <Head title="Official Receipts" />

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Receipt No.</th>
                                <th className="py-3.5 px-6">Client</th>
                                <th className="py-3.5 px-6">Document Reference</th>
                                <th className="py-3.5 px-6">Payment Date</th>
                                <th className="py-3.5 px-6">Method</th>
                                <th className="py-3.5 px-6 text-right">Amount Received (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-850 text-sm">
                            {receipts.data.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-10 text-center text-gray-450">
                                        No receipts found. Generate receipts through the Invoice or Sales list pages.
                                    </td>
                                </tr>
                            ) : (
                                receipts.data.map((receipt) => (
                                    <tr key={receipt.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150">
                                        <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">
                                            {receipt.receipt_number}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="font-semibold text-gray-800 dark:text-gray-200">
                                                {receipt.invoice ? receipt.invoice.customer_name : receipt.sale ? receipt.sale.customer_name : 'N/A'}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            {receipt.invoice ? (
                                                <span className="text-xs text-gray-500 font-mono">
                                                    Invoice: {receipt.invoice.invoice_number}
                                                </span>
                                            ) : receipt.sale ? (
                                                <span className="text-xs text-gray-500 font-mono">
                                                    Sale: {receipt.sale.sale_number}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400">Direct</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6 text-gray-500">
                                            {new Date(receipt.payment_date).toLocaleDateString('ms-MY')}
                                        </td>
                                        <td className="py-4 px-6 text-gray-500 font-medium">
                                            {receipt.payment_method}
                                        </td>
                                        <td className="py-4 px-6 text-right font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(receipt.amount_received)}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <Link
                                                href={route('receipts.show', receipt.id)}
                                                className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 font-semibold"
                                            >
                                                View Receipt &rarr;
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {receipts.links && receipts.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">
                            Showing {receipts.from || 0} to {receipts.to || 0} of {receipts.total} receipts.
                        </span>
                        <div className="flex gap-1">
                            {receipts.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1 text-xs font-semibold rounded ${link.active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'} ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
