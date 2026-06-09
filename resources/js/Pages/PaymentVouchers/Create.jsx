import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create({ unpaidExpenses, prefilledExpense }) {
    // If prefilled is provided, set it as default
    const [selectedExpense, setSelectedExpense] = useState(prefilledExpense || null);

    const { data, setData, post, processing, errors } = useForm({
        expense_id: prefilledExpense ? prefilledExpense.id : '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: prefilledExpense ? prefilledExpense.payment_method : 'Bank Transfer',
        reference_number: '',
        description: prefilledExpense ? `Payment for bill ${prefilledExpense.expense_number}` : '',
        approved_by: 'IT Finance Admin',
    });

    // Handle changing select option
    useEffect(() => {
        if (data.expense_id) {
            const exp = unpaidExpenses.find(e => e.id === parseInt(data.expense_id)) || prefilledExpense;
            if (exp) {
                setSelectedExpense(exp);
                setData(prev => ({
                    ...prev,
                    payment_method: exp.payment_method,
                    description: `Payment for bill ${exp.expense_number} (${exp.description})`,
                }));
            }
        } else {
            setSelectedExpense(null);
        }
    }, [data.expense_id, unpaidExpenses]);

    const submit = (e) => {
        e.preventDefault();
        post(route('vouchers.store'));
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Prepare Payment Voucher (PV)
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Generate official payment proof to settle vendor expense records.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('vouchers.index')}
                            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                        >
                            &larr; Back to List
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Create Payment Voucher" />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Expense Selection & Approvals */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Expense Selection Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Select & Confirm Expense
                                </h3>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Select Unpaid Expense Record *
                                    </label>
                                    {prefilledExpense ? (
                                        <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-800 font-semibold font-mono text-sm flex justify-between items-center">
                                            <span className="text-gray-800 dark:text-gray-200">{prefilledExpense.expense_number} - {prefilledExpense.vendor_name}</span>
                                            <span className="text-blue-600 dark:text-blue-400">{formatCurrency(prefilledExpense.amount)}</span>
                                        </div>
                                    ) : (
                                        <select
                                            className="w-full rounded-lg border-gray-250 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                            value={data.expense_id}
                                            onChange={e => setData('expense_id', e.target.value)}
                                            required
                                        >
                                            <option value="">-- Select Unpaid Expense --</option>
                                            {unpaidExpenses.map(exp => (
                                                <option key={exp.id} value={exp.id}>
                                                    {exp.expense_number} - {exp.vendor_name} ({formatCurrency(exp.amount)})
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                    {errors.expense_id && <p className="text-red-500 text-xs mt-1">{errors.expense_id}</p>}
                                </div>

                                {/* Prefilled details view */}
                                {selectedExpense && (
                                    <div className="bg-gray-50/50 dark:bg-gray-950/30 rounded-xl p-6 border border-gray-100 dark:border-gray-800 space-y-4">
                                        <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Selected Bill Details</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                            <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 dark:border-gray-900 pb-2 sm:pb-0 sm:border-0">
                                                <span className="text-gray-400 w-28">Vendor:</span>
                                                <span className="font-bold text-gray-800 dark:text-gray-200">{selectedExpense.vendor_name}</span>
                                            </div>
                                            <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 dark:border-gray-900 pb-2 sm:pb-0 sm:border-0">
                                                <span className="text-gray-400 w-28">Category:</span>
                                                <span className="font-semibold text-gray-700 dark:text-gray-300">{selectedExpense.category}</span>
                                            </div>
                                            <div className="flex justify-between sm:justify-start sm:gap-4 border-b border-gray-100 dark:border-gray-900 pb-2 sm:pb-0 sm:border-0 sm:col-span-2">
                                                <span className="text-gray-400 w-28">Description:</span>
                                                <span className="text-gray-600 dark:text-gray-400">{selectedExpense.description}</span>
                                            </div>
                                        </div>
                                        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex justify-between items-center">
                                            <span className="text-sm font-semibold text-gray-500">Voucher Amount (Net Pay)</span>
                                            <span className="text-2xl font-mono font-extrabold text-red-600 dark:text-red-400">
                                                {formatCurrency(selectedExpense.amount)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Narration & Approvals Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Voucher Information & Approval
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Payment Description (Narration) *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="Payment purpose notes..."
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                        required
                                    />
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Approved By
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="Name of officer who approved payment"
                                        value={data.approved_by}
                                        onChange={e => setData('approved_by', e.target.value)}
                                    />
                                    {errors.approved_by && <p className="text-red-500 text-xs mt-1">{errors.approved_by}</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Dates, Methods & Actions */}
                    <div className="space-y-6">
                        {/* Payment Schedule Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Date & Method
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Payment Date *
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.payment_date}
                                        onChange={e => setData('payment_date', e.target.value)}
                                        required
                                    />
                                    {errors.payment_date && <p className="text-red-500 text-xs mt-1">{errors.payment_date}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Payment Method *
                                    </label>
                                    <select
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.payment_method}
                                        onChange={e => setData('payment_method', e.target.value)}
                                        required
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
                                        Payment Reference No.
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-955 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. bank ref ID"
                                        value={data.reference_number}
                                        onChange={e => setData('reference_number', e.target.value)}
                                    />
                                    {errors.reference_number && <p className="text-red-500 text-xs mt-1">{errors.reference_number}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Actions Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition"
                            >
                                {processing ? 'Generating...' : 'Generate Payment Voucher'}
                            </button>
                            <Link
                                href={route('vouchers.index')}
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
