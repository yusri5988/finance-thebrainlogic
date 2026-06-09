import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Show({ invoice }) {
    const settings = usePage().props.settings || {};
    const companyName = settings.company_name || 'BrainLogic Solution';
    const companyTagline = settings.company_tagline || 'System Development, Cloud & DevOps';
    const companyAddress = settings.company_address || 'Level 8, Mercu 2, KL Eco City';
    const companyCity = settings.company_city || 'Kuala Lumpur';
    const companyPostcode = settings.company_postcode || '59200';
    const companyState = settings.company_state || '';
    const companyCountry = settings.company_country || 'Malaysia';
    const companyLocation = [companyAddress, [companyCity, companyPostcode, companyState].filter(Boolean).join(', '), companyCountry].filter(Boolean).join('<br />');
    const { data, setData, post, processing, errors } = useForm({
        payment_method: 'Bank Transfer',
        reference_number: '',
        payment_date: new Date().toISOString().split('T')[0],
    });

    const [showReceiptModal, setShowReceiptModal] = useState(false);

    const submitReceipt = (e) => {
        e.preventDefault();
        post(route('invoices.receipt', invoice.id), {
            onSuccess: () => setShowReceiptModal(false)
        });
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    };

    let statusColor = 'bg-gray-100 text-gray-700';
    if (invoice.status === 'Paid') {
        statusColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
    } else if (invoice.status === 'Unpaid') {
        statusColor = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    } else if (invoice.status === 'Overdue') {
        statusColor = 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400';
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                                Invoice {invoice.invoice_number}
                            </h2>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor}`}>
                                {invoice.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Created on {new Date(invoice.created_at).toLocaleDateString('ms-MY')}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('invoices.index')}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition"
                        >
                            &larr; Invoice List
                        </Link>
                        <a
                            href={route('invoices.download', invoice.id)}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition gap-1.5"
                        >
                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                            </svg>
                            Download PDF
                        </a>
                        {invoice.status !== 'Paid' && (
                            <button
                                onClick={() => setShowReceiptModal(true)}
                                className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition"
                            >
                                Generate Receipt
                            </button>
                        )}
                        {invoice.status === 'Paid' && invoice.receipt && (
                            <Link
                                href={route('receipts.show', invoice.receipt.id)}
                                className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition"
                            >
                                View Official Receipt
                            </Link>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Invoice ${invoice.invoice_number}`} />

            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-gray-100 p-8 shadow-sm dark:border-gray-900 dark:bg-gray-900 space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between gap-6 border-b border-gray-100 pb-8 dark:border-gray-800">
                    <div>
                        <h1 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{companyName}</h1>
                        {companyTagline && <p className="text-sm text-gray-500 mt-1">{companyTagline}</p>}
                        <p className="text-xs text-gray-400 mt-3" dangerouslySetInnerHTML={{ __html: companyLocation }} />
                    </div>

                    <div className="text-left md:text-right">
                        <h2 className="text-xl font-bold uppercase tracking-wider text-gray-400">Official Invoice</h2>
                        <p className="text-lg font-mono font-bold text-gray-900 dark:text-gray-100 mt-1">{invoice.invoice_number}</p>
                        <div className="text-xs text-gray-500 space-y-1 mt-4">
                            <div><span className="text-gray-400">Issue Date:</span> {new Date(invoice.issue_date).toLocaleDateString('ms-MY')}</div>
                            <div><span className="text-gray-400">Due Date:</span> {new Date(invoice.due_date).toLocaleDateString('ms-MY')}</div>
                        </div>
                    </div>
                </div>

                {/* Billing details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-100 pb-8 dark:border-gray-800">
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Bill To</h3>
                        <div className="text-base font-bold text-gray-900 dark:text-gray-100">{invoice.customer_name}</div>
                        <div className="text-sm text-gray-500">{invoice.customer_email}</div>
                        {invoice.customer_address && (
                            <p className="text-xs text-gray-400 mt-2 whitespace-pre-line leading-relaxed">
                                {invoice.customer_address}
                            </p>
                        )}
                    </div>

                    {invoice.status === 'Paid' && invoice.receipt && (
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/10 rounded-xl p-4 border border-emerald-150">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                                Payment Information
                            </h3>
                            <div className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
                                <div><span className="text-gray-400">Receipt No.:</span> <span className="font-mono font-semibold">{invoice.receipt.receipt_number}</span></div>
                                <div><span className="text-gray-400">Payment Date:</span> {new Date(invoice.receipt.payment_date).toLocaleDateString('ms-MY')}</div>
                                <div><span className="text-gray-400">Method:</span> {invoice.receipt.payment_method}</div>
                                {invoice.receipt.reference_number && (
                                    <div><span className="text-gray-400">Reference No.:</span> <span className="font-mono">{invoice.receipt.reference_number}</span></div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Items Table */}
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Service Items</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase">
                                    <th className="py-2.5">Description</th>
                                    <th className="py-2.5 text-center w-20">Quantity</th>
                                    <th className="py-2.5 text-right w-36">Unit Price</th>
                                    <th className="py-2.5 text-right w-36">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-850 text-sm">
                                {invoice.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-4 font-medium text-gray-800 dark:text-gray-200">
                                            {item.description}
                                        </td>
                                        <td className="py-4 text-center font-mono">{item.quantity}</td>
                                        <td className="py-4 text-right font-mono">{formatCurrency(item.unit_price)}</td>
                                        <td className="py-4 text-right font-semibold font-mono">{formatCurrency(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Financial Summary */}
                <div className="flex flex-col md:flex-row justify-between gap-6 border-t border-gray-100 pt-8 dark:border-gray-800">
                    <div className="max-w-md">
                        {invoice.notes && (
                            <>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Additional Notes</h4>
                                <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-line">
                                    {invoice.notes}
                                </p>
                            </>
                        )}
                    </div>

                    <div className="w-full md:w-80 space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-mono font-semibold">{formatCurrency(invoice.subtotal)}</span>
                        </div>
                        {invoice.tax_amount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">SST Tax ({invoice.tax_rate}%)</span>
                                <span className="font-mono font-semibold">{formatCurrency(invoice.tax_amount)}</span>
                            </div>
                        )}
                        {invoice.discount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">Discount</span>
                                <span className="font-mono font-semibold text-red-500">-{formatCurrency(invoice.discount)}</span>
                            </div>
                        )}
                        <hr className="border-gray-100 dark:border-gray-800" />
                        <div className="flex justify-between text-base font-bold text-gray-900 dark:text-gray-100">
                            <span>Net Total</span>
                            <span className="font-mono text-lg text-blue-600 dark:text-blue-400">
                                {formatCurrency(invoice.total_amount)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Generate Receipt Modal */}
            {showReceiptModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-xl dark:border-gray-900 dark:bg-gray-900 max-w-md w-full space-y-4">
                        <div>
                            <h3 className="text-lg font-bold">Generate Payment Receipt</h3>
                            <p className="text-xs text-gray-500">
                                Confirm that payment for this invoice has been received into the company account.
                            </p>
                        </div>

                        <form onSubmit={submitReceipt} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Amount Received
                                </label>
                                <div className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400 bg-gray-50 dark:bg-gray-950 p-2.5 rounded-lg border border-gray-100 dark:border-gray-850">
                                    {formatCurrency(invoice.total_amount)}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Payment Date
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-850 dark:bg-gray-950 text-sm"
                                    value={data.payment_date}
                                    onChange={e => setData('payment_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Payment Method
                                </label>
                                <select
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-850 dark:bg-gray-950 text-sm"
                                    value={data.payment_method}
                                    onChange={e => setData('payment_method', e.target.value)}
                                >
                                    <option value="Bank Transfer">Bank Transfer (FPX/DuitNow)</option>
                                    <option value="Credit Card">Credit Card (Stripe/PayPal)</option>
                                    <option value="Cheque">Cheque</option>
                                    <option value="Cash">Cash</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Payment Reference No.
                                </label>
                                <input
                                    type="text"
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-850 dark:bg-gray-950 text-sm"
                                    placeholder="e.g. TXN-993821038"
                                    value={data.reference_number}
                                    onChange={e => setData('reference_number', e.target.value)}
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowReceiptModal(false)}
                                    className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-lg dark:border-gray-800 dark:text-gray-350 dark:hover:bg-gray-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg"
                                >
                                    {processing ? 'Generating...' : 'Confirm & Generate'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
