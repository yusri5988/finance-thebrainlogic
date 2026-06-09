import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        customer_name: '',
        description: '',
        amount: '',
        sale_date: new Date().toISOString().split('T')[0],
        payment_method: 'Bank Transfer',
        status: 'Received',
        reference_number: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('sales.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Register New Sale
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Record retail sales or direct payments from domain, hosting or ad-hoc work.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('sales.index')}
                            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                        >
                            &larr; Back to List
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Record Sale" />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Transaction Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Transaction & Client Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Sale Transaction Details
                                </h3>
                            </div>

                            <div className="space-y-6">
                                {/* Customer Name */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Client Name *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. Ahmad Faiz, Maju Jaya Company"
                                        value={data.customer_name}
                                        onChange={e => setData('customer_name', e.target.value)}
                                        required
                                    />
                                    {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Sale Description *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. Cloud Hosting Standard Plan Renewal"
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                        required
                                    />
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Payment Settings Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Payment Method & Status
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Payment Method
                                    </label>
                                    <select
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.payment_method}
                                        onChange={e => setData('payment_method', e.target.value)}
                                    >
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Cheque">Cheque</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                    {errors.payment_method && <p className="text-red-500 text-xs mt-1">{errors.payment_method}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Receipt Status
                                    </label>
                                    <select
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.status}
                                        onChange={e => setData('status', e.target.value)}
                                    >
                                        <option value="Received">Received (Sale Complete)</option>
                                        <option value="Pending">Pending (Unpaid)</option>
                                    </select>
                                    {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status}</p>}
                                </div>

                                {data.status === 'Received' && (
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Payment Reference / Transaction ID
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                            placeholder="e.g. bank ref, Stripe ID, cash receipt no"
                                            value={data.reference_number}
                                            onChange={e => setData('reference_number', e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Date, Amount & Action */}
                    <div className="space-y-6">
                        {/* Transaction Date Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Transaction Date
                            </h3>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    Sale Date *
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                    value={data.sale_date}
                                    onChange={e => setData('sale_date', e.target.value)}
                                    required
                                />
                                {errors.sale_date && <p className="text-red-500 text-xs mt-1">{errors.sale_date}</p>}
                            </div>
                        </div>

                        {/* Amount Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Transaction Amount
                            </h3>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    Gross Amount (RM) *
                                </label>
                                <div className="relative mt-1 rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">RM</span>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-lg font-mono font-bold shadow-sm transition pl-12"
                                        placeholder="0.00"
                                        value={data.amount}
                                        onChange={e => setData('amount', e.target.value)}
                                        required
                                    />
                                </div>
                                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                            </div>
                        </div>

                        {/* Form Actions Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition"
                            >
                                {processing ? 'Saving...' : 'Register Sale'}
                            </button>
                            <Link
                                href={route('sales.index')}
                                className="w-full inline-flex items-center justify-center rounded-lg border border-gray-250 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                            >
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
