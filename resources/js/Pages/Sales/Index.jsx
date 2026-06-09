import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ sales }) {
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    const handleDelete = (sale) => {
        if (confirm(`Delete sale "${sale.sale_number}"? This action cannot be undone.`)) {
            router.delete(route('sales.destroy', sale.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Direct Sales</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Record and monitor all IT business sales.</p>
                    </div>
                    <Link href={route('sales.create')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition duration-150">
                        + Add Sale
                    </Link>
                </div>
            }
        >
            <Head title="Sales List" />
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Sale No.</th>
                                <th className="py-3.5 px-6">Client</th>
                                <th className="py-3.5 px-6">Description</th>
                                <th className="py-3.5 px-6">Date</th>
                                <th className="py-3.5 px-6">Invoice Relation</th>
                                <th className="py-3.5 px-6">Method</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Amount (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {sales.data.length === 0 ? (
                                <tr><td colSpan="9" className="py-10 text-center text-gray-400">No sales recorded.</td></tr>
                            ) : (
                                sales.data.map((sale) => {
                                    let sc = 'bg-gray-100 text-gray-700';
                                    if (sale.status === 'Received') sc = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
                                    else if (sale.status === 'Pending') sc = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
                                    return (
                                        <tr key={sale.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150">
                                            <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">{sale.sale_number}</td>
                                            <td className="py-4 px-6 font-semibold">{sale.customer_name}</td>
                                            <td className="py-4 px-6 text-gray-500 max-w-xs truncate">{sale.description}</td>
                                            <td className="py-4 px-6 text-gray-500">{new Date(sale.sale_date).toLocaleDateString('ms-MY')}</td>
                                            <td className="py-4 px-6">
                                                {sale.invoice ? (
                                                    <Link href={route('invoices.show', sale.invoice.id)} className="text-xs font-mono text-blue-600 hover:text-blue-500 dark:text-blue-400 underline">{sale.invoice.invoice_number}</Link>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">Direct Sale</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-gray-500">{sale.payment_method}</td>
                                            <td className="py-4 px-6"><span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${sc}`}>{sale.status}</span></td>
                                            <td className="py-4 px-6 text-right font-semibold font-mono text-gray-900 dark:text-gray-100">{fmt(sale.amount)}</td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {!sale.invoice_id && <Link href={route('sales.edit', sale.id)} className="text-xs bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</Link>}
                                                    {!sale.invoice_id &&                                                     <button onClick={() => handleDelete(sale)} className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Delete</button>}
                                                    {sale.invoice_id &&                                                     <span className="text-xs text-gray-400 italic">From Invoice</span>}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                {sales.links && sales.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">Showing {sales.from || 0} to {sales.to || 0} of {sales.total} sales.</span>
                        <div className="flex gap-1">
                            {sales.links.map((link, idx) => (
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
