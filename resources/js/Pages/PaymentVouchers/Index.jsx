import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ vouchers }) {
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    const handleDelete = (voucher) => {
        if (confirm(`Delete voucher "${voucher.voucher_number}"? This action cannot be undone.`)) {
            router.delete(route('vouchers.destroy', voucher.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Payment Vouchers</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">List of official payment vouchers generated for each settled expense.</p>
                    </div>
                    <Link href={route('vouchers.create')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition duration-150">
                        + New Voucher
                    </Link>
                </div>
            }
        >
            <Head title="Payment Vouchers" />
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Voucher No.</th>
                                <th className="py-3.5 px-6">Payee</th>
                                <th className="py-3.5 px-6">Payment Date</th>
                                <th className="py-3.5 px-6">Method</th>
                                <th className="py-3.5 px-6">Reference Expense</th>
                                <th className="py-3.5 px-6 text-right">Amount Paid (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-850 text-sm">
                            {vouchers.data.length === 0 ? (
                                <tr><td colSpan="7" className="py-10 text-center text-gray-400">No payment vouchers found.</td></tr>
                            ) : (
                                vouchers.data.map((voucher) => (
                                    <tr key={voucher.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150">
                                        <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">{voucher.voucher_number}</td>
                                        <td className="py-4 px-6 font-semibold">{voucher.payee_name}</td>
                                        <td className="py-4 px-6 text-gray-500">{new Date(voucher.payment_date).toLocaleDateString('ms-MY')}</td>
                                        <td className="py-4 px-6 text-gray-500">{voucher.payment_method}</td>
                                        <td className="py-4 px-6">
                                            {voucher.expense ? (
                                                <span className="text-xs text-gray-400 font-mono">Expense: {voucher.expense.expense_number}</span>
                                            ) : (
                                                <span className="text-xs text-gray-450 italic">Direct</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6 text-right font-semibold font-mono text-red-600 dark:text-red-400">{fmt(voucher.amount_paid)}</td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link href={route('vouchers.show', voucher.id)} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1.5 rounded-lg transition">View</Link>
                                                <Link href={route('vouchers.edit', voucher.id)} className="text-xs bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</Link>
                                                <button onClick={() => handleDelete(voucher)} className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {vouchers.links && vouchers.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">Showing {vouchers.from || 0} to {vouchers.to || 0} of {vouchers.total} vouchers.</span>
                        <div className="flex gap-1">
                            {vouchers.links.map((link, idx) => (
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
