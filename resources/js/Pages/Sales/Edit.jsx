import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ sale }) {
    const { data, setData, put, processing, errors } = useForm({
        customer_name: sale.customer_name || '',
        description: sale.description || '',
        amount: sale.amount || '',
        sale_date: sale.sale_date?.split('T')[0] || '',
        payment_method: sale.payment_method || 'Bank Transfer',
        status: sale.status || 'Received',
    });

    const submit = (e) => { e.preventDefault(); put(route('sales.update', sale.id)); };
    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Edit Sale</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Updating <strong className="font-mono">{sale.sale_number}</strong></p>
                    </div>
                    <Link href={route('sales.index')} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">← Back to List</Link>
                </div>
            }
        >
            <Head title={`Edit — ${sale.sale_number}`} />

            <form onSubmit={submit} className="max-w-3xl">
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                        <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Sale Details</h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Client Name *</label>
                                <input type="text" className={inputClass} value={data.customer_name} onChange={e => setData('customer_name', e.target.value)} required />
                                {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Sale Date *</label>
                                <input type="date" className={inputClass} value={data.sale_date} onChange={e => setData('sale_date', e.target.value)} required />
                                {errors.sale_date && <p className="text-red-500 text-xs mt-1">{errors.sale_date}</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Description *</label>
                                <input type="text" className={inputClass} value={data.description} onChange={e => setData('description', e.target.value)} required />
                                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Payment Method</label>
                                <select className={inputClass} value={data.payment_method} onChange={e => setData('payment_method', e.target.value)}>
                                    <option>Bank Transfer</option><option>Credit Card</option><option>Cash</option><option>Cheque</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Status</label>
                                <select className={inputClass} value={data.status} onChange={e => setData('status', e.target.value)}>
                                    <option value="Received">Received</option><option value="Pending">Pending</option>
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Amount (RM) *</label>
                                <div className="relative mt-1">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><span className="text-gray-500 sm:text-sm">RM</span></div>
                                    <input type="number" step="0.01" min="0.01" className={`${inputClass} text-right text-lg font-mono font-bold pl-12 text-emerald-600 dark:text-emerald-400`} value={data.amount} onChange={e => setData('amount', e.target.value)} required />
                                </div>
                                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={processing} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition">
                            {processing ? 'Saving...' : 'Update Sale'}
                        </button>
                        <Link href={route('sales.index')} className="inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition">Cancel</Link>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
