import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ expense, categories }) {
    const { data, setData, put, processing, errors } = useForm({
        vendor_name: expense.vendor_name || '',
        category: expense.category || '',
        description: expense.description || '',
        amount: expense.amount || '',
        expense_date: expense.expense_date?.split('T')[0] || '',
        payment_method: expense.payment_method || 'Bank Transfer',
        status: expense.status || 'Paid',
    });

    const submit = (e) => { e.preventDefault(); put(route('expenses.update', expense.id)); };
    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Edit Expense</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Updating <strong className="font-mono">{expense.expense_number}</strong></p>
                    </div>
                    <Link href={route('expenses.index')} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">← Back to List</Link>
                </div>
            }
        >
            <Head title={`Edit — ${expense.expense_number}`} />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-rose-50 dark:bg-rose-950/50 rounded-lg text-rose-600 dark:text-rose-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Expense Details</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Vendor / Supplier *</label>
                                    <input type="text" className={inputClass} value={data.vendor_name} onChange={e => setData('vendor_name', e.target.value)} required />
                                    {errors.vendor_name && <p className="text-red-500 text-xs mt-1">{errors.vendor_name}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Category</label>
                                    <select className={inputClass} value={data.category} onChange={e => setData('category', e.target.value)}>
                                        {categories.map((cat, idx) => <option key={idx} value={cat}>{cat}</option>)}
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Description *</label>
                                    <input type="text" className={inputClass} value={data.description} onChange={e => setData('description', e.target.value)} required />
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-3">Payment Method & Status</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Payment Method</label>
                                    <select className={inputClass} value={data.payment_method} onChange={e => setData('payment_method', e.target.value)}>
                                        <option>Credit Card</option><option>Bank Transfer</option><option>Cheque</option><option>Cash</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Payment Status</label>
                                    <select className={inputClass} value={data.status} onChange={e => setData('status', e.target.value)}>
                                        <option value="Paid">Paid</option><option value="Unpaid">Unpaid</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Expense Date</h3>
                            <div>
                                <label className={labelClass}>Bill Date *</label>
                                <input type="date" className={inputClass} value={data.expense_date} onChange={e => setData('expense_date', e.target.value)} required />
                                {errors.expense_date && <p className="text-red-500 text-xs mt-1">{errors.expense_date}</p>}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Expense Amount</h3>
                            <div>
                                <label className={labelClass}>Amount (RM) *</label>
                                <div className="relative mt-1">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><span className="text-gray-500 sm:text-sm">RM</span></div>
                                    <input type="number" step="0.01" min="0.01" className={`${inputClass} text-right text-lg font-mono font-bold pl-12 text-rose-600 dark:text-rose-400`} placeholder="0.00" value={data.amount} onChange={e => setData('amount', e.target.value)} required />
                                </div>
                                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button type="submit" disabled={processing} className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition">
                                {processing ? 'Saving...' : 'Update Expense'}
                            </button>
                            <Link href={route('expenses.index')} className="w-full inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition">Cancel</Link>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
