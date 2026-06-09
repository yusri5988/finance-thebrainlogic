import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ voucher }) {
    const { data, setData, put, processing, errors } = useForm({
        payment_date: voucher.payment_date?.split('T')[0] || '',
        payment_method: voucher.payment_method || 'Bank Transfer',
        reference_number: voucher.reference_number || '',
        description: voucher.description || '',
        approved_by: voucher.approved_by || '',
    });

    const submit = (e) => { e.preventDefault(); put(route('vouchers.update', voucher.id)); };
    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Edit Payment Voucher</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Updating <strong className="font-mono">{voucher.voucher_number}</strong></p>
                    </div>
                    <Link href={route('vouchers.show', voucher.id)} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">← Back</Link>
                </div>
            }
        >
            <Head title={`Edit — ${voucher.voucher_number}`} />

            <form onSubmit={submit} className="max-w-3xl">
                <div className="space-y-6">
                    {/* Summary Card */}
                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-center gap-3">
                        <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <div>
                            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Payee: {voucher.payee_name} | Amount: <span className="font-mono">{fmt(voucher.amount_paid)}</span></p>
                            <p className="text-xs text-amber-600 dark:text-amber-400">Amount and payee cannot be changed here. Only payment details can be updated.</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                        <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Payment Details</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Payment Date *</label>
                                <input type="date" className={inputClass} value={data.payment_date} onChange={e => setData('payment_date', e.target.value)} required />
                                {errors.payment_date && <p className="text-red-500 text-xs mt-1">{errors.payment_date}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Payment Method *</label>
                                <select className={inputClass} value={data.payment_method} onChange={e => setData('payment_method', e.target.value)}>
                                    <option>Bank Transfer</option><option>Credit Card</option><option>Cheque</option><option>Cash</option>
                                </select>
                                {errors.payment_method && <p className="text-red-500 text-xs mt-1">{errors.payment_method}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Reference No. / Receipt</label>
                                <input type="text" className={inputClass} placeholder="e.g. TXN-12345, CHQ-001" value={data.reference_number} onChange={e => setData('reference_number', e.target.value)} />
                                {errors.reference_number && <p className="text-red-500 text-xs mt-1">{errors.reference_number}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Approved By</label>
                                <input type="text" className={inputClass} placeholder="Nama pegawai yang luluskan" value={data.approved_by} onChange={e => setData('approved_by', e.target.value)} />
                                {errors.approved_by && <p className="text-red-500 text-xs mt-1">{errors.approved_by}</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Description / Notes *</label>
                                <textarea className={inputClass} rows={3} value={data.description} onChange={e => setData('description', e.target.value)} required />
                                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={processing} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition">
                            {processing ? 'Saving...' : 'Update Voucher'}
                        </button>
                        <Link href={route('vouchers.show', voucher.id)} className="inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition">Cancel</Link>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
