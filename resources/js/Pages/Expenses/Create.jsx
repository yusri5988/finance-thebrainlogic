import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create({ categories }) {
    const { data, setData, post, processing, errors } = useForm({
        vendor_name: '',
        category: categories[0] || 'Cloud Hosting',
        description: '',
        amount: '',
        expense_date: new Date().toISOString().split('T')[0],
        payment_method: 'Credit Card',
        status: 'Paid',
        reference_number: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('expenses.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Record New Expense
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Record all incoming bills or IT company operating costs.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('expenses.index')}
                            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                        >
                            &larr; Back to List
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Record Expense" />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Vendor & Category Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Vendor & Category Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-rose-50 dark:bg-rose-950/50 rounded-lg text-rose-600 dark:text-rose-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Bill / Expense Details
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Vendor Name */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Vendor / Supplier *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. Amazon Web Services, GitHub Inc"
                                        value={data.vendor_name}
                                        onChange={e => setData('vendor_name', e.target.value)}
                                        required
                                    />
                                    {errors.vendor_name && <p className="text-red-500 text-xs mt-1">{errors.vendor_name}</p>}
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Expense Category
                                    </label>
                                    <select
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.category}
                                        onChange={e => setData('category', e.target.value)}
                                    >
                                        {categories.map((cat, idx) => (
                                            <option key={idx} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
                                </div>

                                {/* Description */}
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Expense Description *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. EC2 & RDS hosting bill for May"
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                        required
                                    />
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Payment Details Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-rose-50 dark:bg-rose-950/50 rounded-lg text-rose-600 dark:text-rose-400">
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
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.payment_method}
                                        onChange={e => setData('payment_method', e.target.value)}
                                    >
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="Cheque">Cheque</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                    {errors.payment_method && <p className="text-red-500 text-xs mt-1">{errors.payment_method}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Payment Status
                                    </label>
                                    <select
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.status}
                                        onChange={e => setData('status', e.target.value)}
                                    >
                                        <option value="Paid">Paid (Generate Voucher immediately)</option>
                                        <option value="Unpaid">Unpaid (To be paid later)</option>
                                    </select>
                                    {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status}</p>}
                                </div>

                                {data.status === 'Paid' && (
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Payment Reference No. / Vendor Receipt
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                            placeholder="e.g. bank ref, Stripe ID, billing ref no"
                                            value={data.reference_number}
                                            onChange={e => setData('reference_number', e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Date, Amount & Actions */}
                    <div className="space-y-6">
                        {/* Expense Date Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Expense Date
                            </h3>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    Bill Date *
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                    value={data.expense_date}
                                    onChange={e => setData('expense_date', e.target.value)}
                                    required
                                />
                                {errors.expense_date && <p className="text-red-500 text-xs mt-1">{errors.expense_date}</p>}
                            </div>
                        </div>

                        {/* Amount Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Expense Amount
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
                                        className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-lg font-mono font-bold shadow-sm transition pl-12 text-rose-600 dark:text-rose-400"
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
                                {processing ? 'Saving...' : 'Register Expense'}
                            </button>
                            <Link
                                href={route('expenses.index')}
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
