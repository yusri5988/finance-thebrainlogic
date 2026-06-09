import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ expenses }) {
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    const handleDelete = (expense) => {
        if (confirm(`Delete expense "${expense.expense_number}"? Related payment vouchers will also be deleted.`)) {
            router.delete(route('expenses.destroy', expense.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Expenses</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage all IT company bills (Cloud servers, SaaS licenses, office rent, contractor salaries).</p>
                    </div>
                    <Link href={route('expenses.create')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition duration-150">
+ Add Expense
                    </Link>
                </div>
            }
        >
            <Head title="Expenses" />
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Expense No.</th>
                                <th className="py-3.5 px-6">Vendor / Supplier</th>
                                <th className="py-3.5 px-6">Category</th>
                                <th className="py-3.5 px-6">Description</th>
                                <th className="py-3.5 px-6">Expense Date</th>
                                <th className="py-3.5 px-6">Method</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Amount (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-850 text-sm">
                            {expenses.data.length === 0 ? (
                                <tr><td colSpan="9" className="py-10 text-center text-gray-400">No expenses recorded. Click &quot;+ Add Expense&quot; to record a new bill.</td></tr>
                            ) : (
                                expenses.data.map((expense) => {
                                    let sc = 'bg-gray-100 text-gray-700';
                                    if (expense.status === 'Paid') sc = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
                                    else if (expense.status === 'Unpaid') sc = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
                                    return (
                                        <tr key={expense.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150">
                                            <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">{expense.expense_number}</td>
                                            <td className="py-4 px-6 font-semibold">{expense.vendor_name}</td>
                                            <td className="py-4 px-6"><span className="inline-flex items-center rounded bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs font-semibold text-gray-600 dark:text-gray-300">{expense.category}</span></td>
                                            <td className="py-4 px-6 text-gray-500 max-w-xs truncate">{expense.description}</td>
                                            <td className="py-4 px-6 text-gray-500">{new Date(expense.expense_date).toLocaleDateString('ms-MY')}</td>
                                            <td className="py-4 px-6 text-gray-500">{expense.payment_method}</td>
                                            <td className="py-4 px-6"><span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${sc}`}>{expense.status}</span></td>
                                            <td className="py-4 px-6 text-right font-semibold font-mono text-gray-950 dark:text-gray-50">{fmt(expense.amount)}</td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                                    {expense.status === 'Unpaid' && (
                                                        <Link href={route('vouchers.create', { expense_id: expense.id })} className="inline-flex items-center text-xs bg-amber-600 hover:bg-amber-500 text-white font-bold px-2.5 py-1.5 rounded-lg transition">Create PV</Link>
                                                    )}
                                                    {expense.payment_voucher && (
                                                        <Link href={route('vouchers.show', expense.payment_voucher.id)} className="text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400 font-semibold">
                                                            PV: {expense.payment_voucher.voucher_number}
                                                        </Link>
                                                    )}
                                                    <Link href={route('expenses.edit', expense.id)} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</Link>
                                                    <button onClick={() => handleDelete(expense)} className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                {expenses.links && expenses.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">Showing {expenses.from || 0} to {expenses.to || 0} of {expenses.total} expenses.</span>
                        <div className="flex gap-1">
                            {expenses.links.map((link, idx) => (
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
