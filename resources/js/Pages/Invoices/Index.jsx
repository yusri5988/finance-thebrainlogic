import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ invoices }) {
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    const handleDelete = (invoice) => {
        if (invoice.status === 'Paid') { alert('Paid invoices cannot be deleted.'); return; }
        if (confirm(`Delete invoice "${invoice.invoice_number}"? This action cannot be undone.`)) {
            router.delete(route('invoices.destroy', invoice.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Invoice List</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage client invoices for your IT services.</p>
                    </div>
                    <Link href={route('invoices.create')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition duration-150">
+ Add Invoice
                    </Link>
                </div>
            }
        >
            <Head title="Invoices" />
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Invoice No.</th>
                                <th className="py-3.5 px-6">Client</th>
                                <th className="py-3.5 px-6">Issue Date</th>
                                <th className="py-3.5 px-6">Due Date</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Amount (RM)</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {invoices.data.length === 0 ? (
                                <tr><td colSpan="7" className="py-10 text-center text-gray-400">No invoices found. Click &quot;+ Add Invoice&quot; to start.</td></tr>
                            ) : (
                                invoices.data.map((invoice) => {
                                    let sc = 'bg-gray-100 text-gray-700';
                                    if (invoice.status === 'Paid') sc = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
                                    else if (invoice.status === 'Unpaid') sc = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
                                    else if (invoice.status === 'Overdue') sc = 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400';
                                    return (
                                        <tr key={invoice.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition duration-150">
                                            <td className="py-4 px-6 font-mono font-semibold text-gray-900 dark:text-gray-100">{invoice.invoice_number}</td>
                                            <td className="py-4 px-6">
                                                <div className="font-semibold text-gray-800 dark:text-gray-200">{invoice.customer_name}</div>
                                                <div className="text-xs text-gray-400">{invoice.customer_email}</div>
                                            </td>
                                            <td className="py-4 px-6 text-gray-500">{new Date(invoice.issue_date).toLocaleDateString('ms-MY')}</td>
                                            <td className="py-4 px-6 text-gray-500">{new Date(invoice.due_date).toLocaleDateString('ms-MY')}</td>
                                            <td className="py-4 px-6"><span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${sc}`}>{invoice.status}</span></td>
                                            <td className="py-4 px-6 text-right font-semibold font-mono text-gray-900 dark:text-gray-100">{fmt(invoice.total_amount)}</td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link href={route('invoices.show', invoice.id)} className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-2.5 py-1.5 rounded-lg transition">View</Link>
                                                    {invoice.status !== 'Paid' && <Link href={route('invoices.edit', invoice.id)} className="text-xs bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</Link>}
                                                    {invoice.status !== 'Paid' && <button onClick={() => handleDelete(invoice)} className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg transition">Delete</button>}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                {invoices.links && invoices.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">Showing {invoices.from || 0} to {invoices.to || 0} of {invoices.total} invoices.</span>
                        <div className="flex gap-1">
                            {invoices.links.map((link, idx) => (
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
