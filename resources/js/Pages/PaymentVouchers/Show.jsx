import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Show({ voucher }) {
    const settings = usePage().props.settings || {};
    const companyName = settings.company_name || 'BrainLogic Solution';
    const companyAddress = settings.company_address || 'Level 8, Mercu 2, KL Eco City';
    const companyCity = settings.company_city || 'Kuala Lumpur';
    const companyPostcode = settings.company_postcode || '59200';
    const companyState = settings.company_state || '';
    const companyCountry = settings.company_country || 'Malaysia';
    const companyLocation = [companyAddress, [companyCity, companyPostcode, companyState].filter(Boolean).join(', '), companyCountry].filter(Boolean).join('<br />');
    const accountsTeam = settings.accounts_team || 'BrainLogic Accounts';
    const financeAdmin = settings.finance_admin || 'BrainLogic Finance Admin';
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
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
                            Payment Voucher {voucher.voucher_number}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Record of outgoing expense that has been settled.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                        <Link
                            href={route('vouchers.index')}
                            className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition"
                        >
                            &larr; Voucher List
                        </Link>
                        <a
                            href={route('vouchers.download', voucher.id)}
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
                            Print Voucher
                        </button>
                    </div>
                </div>
            }
        >
            <Head title={`Voucher ${voucher.voucher_number}`} />

            <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 p-8 shadow-sm dark:border-gray-900 dark:bg-gray-900 space-y-8 print:border-none print:shadow-none print:p-0">
                {/* Voucher Header */}
                <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-gray-100 pb-8 dark:border-gray-800">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-950 dark:text-gray-50">{companyName}</h1>
                        <p className="text-xs text-gray-450 leading-relaxed mt-2" dangerouslySetInnerHTML={{ __html: companyLocation }} />
                    </div>

                    <div className="text-left sm:text-right">
                        <h2 className="text-xl font-bold uppercase tracking-widest text-red-600 dark:text-red-500">Payment Voucher</h2>
                        <p className="text-xs text-gray-450 mt-1">Payment Voucher</p>
                        <div className="text-sm font-mono font-bold text-gray-900 dark:text-gray-150 mt-4">
                            Voucher No.: {voucher.voucher_number}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                            Date: {new Date(voucher.payment_date).toLocaleDateString('ms-MY')}
                        </div>
                    </div>
                </div>

                {/* Voucher Body Grid */}
                <div className="space-y-6 bg-gray-50/50 dark:bg-gray-900/20 rounded-2xl p-6 border border-gray-100 dark:border-gray-850">
                    {/* Payee Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Paid To (Payee):</div>
                        <div className="sm:col-span-3 font-bold text-gray-800 dark:text-gray-200 text-base">
                            {voucher.payee_name}
                        </div>
                    </div>

                    {/* Amount In Figures */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Amount Paid:</div>
                        <div className="sm:col-span-3 text-2xl font-mono font-extrabold text-red-600 dark:text-red-400">
                            {formatCurrency(voucher.amount_paid)}
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Payment Method:</div>
                        <div className="sm:col-span-3 font-semibold text-gray-700 dark:text-gray-300">
                            {voucher.payment_method}
                            {voucher.reference_number && (
                                <span className="text-xs font-mono font-normal text-gray-400 ml-2">
                                    (No. Rujukan: {voucher.reference_number})
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Description / Narration */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start text-sm">
                        <div className="text-gray-400 font-semibold uppercase text-xs">Details / Narration:</div>
                        <div className="sm:col-span-3 text-gray-750 dark:text-gray-300 space-y-2">
                            <div className="font-semibold">{voucher.description}</div>
                            {voucher.expense && (
                                <div className="text-xs text-gray-400 space-y-1">
                                    <div>Bill Reference: <span className="font-mono">{voucher.expense.expense_number}</span></div>
                                    <div>Original Description: {voucher.expense.description}</div>
                                    <div>Category: {voucher.expense.category}</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Approvals Sign-off Block */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 border-t border-gray-100 dark:border-gray-800 text-center">
                    {/* Prepared By */}
                    <div className="space-y-4">
                        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-end justify-center text-xs text-gray-500 font-medium">
                            {accountsTeam}
                        </div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Prepared By</div>
                    </div>

                    {/* Checked By */}
                    <div className="space-y-4">
                        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-end justify-center text-xs text-gray-500 font-medium">
                            Internal Auditor
                        </div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Checked By</div>
                    </div>

                    {/* Approved By */}
                    <div className="space-y-4">
                        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-end justify-center text-xs text-gray-500 font-semibold text-blue-600 dark:text-blue-400">
                            {voucher.approved_by || financeAdmin}
                        </div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Approved By</div>
                    </div>

                    {/* Received By */}
                    <div className="space-y-4">
                        <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-end justify-center text-xs text-gray-500 font-medium">
                            {/* Sign space for payee */}
                        </div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Received By (Payee)</div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
