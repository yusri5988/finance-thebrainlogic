import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Show({ receipt }) {
    const settings = usePage().props.settings || {};
    const companyName = settings.company_name || 'BrainLogic Solution';
    const companyAddress = settings.company_address || 'Level 8, Mercu 2, KL Eco City';
    const companyCity = settings.company_city || 'Kuala Lumpur';
    const companyPostcode = settings.company_postcode || '59200';
    const companyState = settings.company_state || '';
    const companyCountry = settings.company_country || 'Malaysia';
    const companyLocation = [companyAddress, [companyCity, companyPostcode, companyState].filter(Boolean).join(', '), companyCountry].filter(Boolean).join('<br />');
    const financeTeam = settings.finance_team || 'BrainLogic Finance Team';
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    };

    // Words converter helper for English/Malay
    const numberToWords = (amount) => {
        // A simple converter helper for MYR words
        // For simplicity, we just output the RM value in text format or return empty
        return null;
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Payment Receipt {receipt.receipt_number}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Official payment proof for client invoice.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                        <Link
                            href={route('receipts.index')}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition"
                        >
                            &larr; Receipt List
                        </Link>
                        <a
                            href={route('receipts.download', receipt.id)}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition gap-1.5"
                        >
                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                            </svg>
                            Download PDF
                        </a>
                        <button
                            onClick={handlePrint}
                            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition"
                        >
                            Print Receipt
                        </button>
                    </div>
                </div>
            }
        >
            <Head title={`Receipt ${receipt.receipt_number}`} />

            <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 p-8 shadow-sm dark:border-gray-900 dark:bg-gray-900 space-y-8 relative overflow-hidden print:border-none print:shadow-none print:p-0">
                {/* Diagonal Watermark for Official Copy */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none opacity-[0.03] dark:opacity-[0.02]">
                    <div className="text-[120px] font-black tracking-widest uppercase rotate-12">
                        PAID
                    </div>
                </div>

                {/* Receipt Header */}
                <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-gray-100 pb-8 dark:border-gray-800">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-950 dark:text-gray-50">{companyName}</h1>
                        <p className="text-xs text-gray-450 leading-relaxed mt-2" dangerouslySetInnerHTML={{ __html: companyLocation }} />
                    </div>

                    <div className="text-left sm:text-right">
                        <h2 className="text-xl font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-500">Official Receipt</h2>
                        <p className="text-xs text-gray-450 mt-1">Official Receipt</p>
                        <div className="text-sm font-mono font-bold text-gray-900 dark:text-gray-150 mt-4">
                            Receipt No.: {receipt.receipt_number}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                            Date: {new Date(receipt.payment_date).toLocaleDateString('ms-MY')}
                        </div>
                    </div>
                </div>

                {/* Receipt Body - Standard Voucher/Receipt Block */}
                <div className="space-y-6 bg-gray-50/50 dark:bg-gray-900/20 rounded-2xl p-6 border border-gray-100 dark:border-gray-850">
                    {/* Payee Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Received From:</div>
                        <div className="sm:col-span-3 font-bold text-gray-800 dark:text-gray-250 text-base">
                            {receipt.invoice ? receipt.invoice.customer_name : receipt.sale ? receipt.sale.customer_name : 'Customer'}
                        </div>
                    </div>

                    {/* Amount In Figures */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Amount Received:</div>
                        <div className="sm:col-span-3 text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(receipt.amount_received)}
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Payment Method:</div>
                        <div className="sm:col-span-3 font-semibold text-gray-700 dark:text-gray-300">
                            {receipt.payment_method}
                            {receipt.reference_number && (
                                <span className="text-xs font-mono font-normal text-gray-400 ml-2">
                                    (Reference No.: {receipt.reference_number})
                                </span>
                            )}
                        </div>
                    </div>

                    {/* For Payment Of */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">For Payment:</div>
                        <div className="sm:col-span-3 text-gray-700 dark:text-gray-300">
                            {receipt.invoice ? (
                                <div className="space-y-1">
                                    <div className="font-semibold">Invoice {receipt.invoice.invoice_number}</div>
                                    <div className="text-xs text-gray-400 whitespace-pre-line leading-relaxed">
                                        Notes: {receipt.notes || receipt.invoice.notes || 'Full payment.'}
                                    </div>
                                </div>
                            ) : receipt.sale ? (
                                <div className="space-y-1">
                                    <div className="font-semibold">Direct Sale: {receipt.sale.sale_number}</div>
                                    <div className="text-xs text-gray-400 leading-relaxed">
                                        Description: {receipt.sale.description}
                                    </div>
                                </div>
                            ) : (
                                <span>IT service payment</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Signoff */}
                <div className="flex flex-col sm:flex-row justify-between items-end gap-8 pt-8">
                    <div className="text-xs text-gray-400 italic max-w-sm">
                        Note: This is a computer-generated receipt. No physical signature is required.
                    </div>

                    <div className="w-56 text-center space-y-2">
                        <div className="text-xs text-gray-400 uppercase tracking-widest">Received & Confirmed By:</div>
                        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-center justify-center font-serif text-sm italic text-blue-600 dark:text-blue-400">
                            {financeTeam}
                        </div>
                        <div className="text-xs text-gray-500 font-bold">{companyName}</div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
