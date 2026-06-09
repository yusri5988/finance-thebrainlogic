import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        sst_reg_no: '',
        notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('clients.store'));
    };

    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Add New Client
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Save client information for reuse in invoices and quotations.
                        </p>
                    </div>
                    <Link
                        href={route('clients.index')}
                        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                    >
                        ← Back to List
                    </Link>
                </div>
            }
        >
            <Head title="Add Client" />

            <form onSubmit={submit} className="max-w-3xl">
                <div className="space-y-6">
                    {/* Basic Information */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-3">
                            <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Client Information</h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Company / Individual Name *</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. ABC Company Sdn Bhd / Ali bin Abu"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    required
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>Email Address</label>
                                <input
                                    type="email"
                                    className={inputClass}
                                    placeholder="e.g. account@company.com"
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                />
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>Phone No.</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. 012-3456789"
                                    value={data.phone}
                                    onChange={e => setData('phone', e.target.value)}
                                />
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className={labelClass}>Full Address</label>
                                <textarea
                                    className={inputClass}
                                    rows={3}
                                    placeholder="e.g. No. 1, Jalan Teknologi 1/1, Taman Teknologi, 63000 Cyberjaya, Selangor"
                                    value={data.address}
                                    onChange={e => setData('address', e.target.value)}
                                />
                                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>SST Registration No.</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. W10-1234-12345678 (if any)"
                                    value={data.sst_reg_no}
                                    onChange={e => setData('sst_reg_no', e.target.value)}
                                />
                                <p className="text-xs text-gray-400 mt-1">Fill if client has SST registration number.</p>
                                {errors.sst_reg_no && <p className="text-red-500 text-xs mt-1">{errors.sst_reg_no}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>Additional Notes</label>
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    placeholder="e.g. Contact Mr. Razif for payment"
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                />
                                {errors.notes && <p className="text-red-500 text-xs mt-1">{errors.notes}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition"
                        >
                            {processing ? 'Saving...' : 'Save Client'}
                        </button>
                        <Link
                            href={route('clients.index')}
                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
