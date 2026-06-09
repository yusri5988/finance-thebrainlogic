import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        customer_name: '',
        customer_email: '',
        customer_address: '',
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days default
        tax_rate: 6.00, // default 6% SST
        discount: 0.00,
        notes: '',
        items: [
            { description: '', quantity: 1, unit_price: 0.00 }
        ]
    });

    const [subtotal, setSubtotal] = useState(0);
    const [taxAmount, setTaxAmount] = useState(0);
    const [total, setTotal] = useState(0);

    // Calculate totals dynamically whenever items, tax_rate, or discount changes
    useEffect(() => {
        let sub = 0;
        data.items.forEach(item => {
            const qty = parseFloat(item.quantity) || 0;
            const price = parseFloat(item.unit_price) || 0;
            sub += qty * price;
        });

        const taxRate = parseFloat(data.tax_rate) || 0;
        const discountVal = parseFloat(data.discount) || 0;

        const tax = sub * (taxRate / 100);
        const finalTotal = Math.max(0, sub + tax - discountVal);

        setSubtotal(sub);
        setTaxAmount(tax);
        setTotal(finalTotal);
    }, [data.items, data.tax_rate, data.discount]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        setData('items', newItems);
    };

    const addItemRow = () => {
        setData('items', [...data.items, { description: '', quantity: 1, unit_price: 0.00 }]);
    };

    const removeItemRow = (index) => {
        if (data.items.length > 1) {
            const newItems = data.items.filter((_, i) => i !== index);
            setData('items', newItems);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('invoices.store'));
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
                            Create New Invoice
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Prepare detailed invoices with tax (SST) calculation & automatic discount.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('invoices.index')}
                            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                        >
                            &larr; Back to List
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Create Invoice" />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column: Client & Items */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Customer Info Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Client Information
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Client Name *
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="e.g. Acme Corp Sdn Bhd"
                                        value={data.customer_name}
                                        onChange={e => setData('customer_name', e.target.value)}
                                        required
                                    />
                                    {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Client Email *
                                    </label>
                                    <input
                                        type="email"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="billing@customer.com"
                                        value={data.customer_email}
                                        onChange={e => setData('customer_email', e.target.value)}
                                        required
                                    />
                                    {errors.customer_email && <p className="text-red-500 text-xs mt-1">{errors.customer_email}</p>}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Client Address
                                    </label>
                                    <textarea
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                        placeholder="Enter full company address..."
                                        rows="3"
                                        value={data.customer_address}
                                        onChange={e => setData('customer_address', e.target.value)}
                                    />
                                    {errors.customer_address && <p className="text-red-500 text-xs mt-1">{errors.customer_address}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Invoice Items Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-6">
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="flex items-center space-x-2">
                                    <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Invoice Items</h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={addItemRow}
                                    className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition"
                                >
                                    + Add Row
                                </button>
                            </div>

                            {/* Desktop/Tablet Table Layout */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                                            <th className="pb-3 w-7/12">Item / Service Description</th>
                                            <th className="pb-3 w-1/12 text-center">Quantity</th>
                                            <th className="pb-3 w-2/12 text-right">Unit Price (RM)</th>
                                            <th className="pb-3 w-2/12 text-right">Total (RM)</th>
                                            <th className="pb-3 w-1/12 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                        {data.items.map((item, index) => (
                                            <tr key={index} className="group">
                                                <td className="py-3 pr-4">
                                                    <input
                                                        type="text"
                                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                                        placeholder="e.g. E-Commerce System Development..."
                                                        value={item.description}
                                                        onChange={e => handleItemChange(index, 'description', e.target.value)}
                                                        required
                                                    />
                                                    {errors[`items.${index}.description`] && (
                                                        <p className="text-red-500 text-xs mt-1">Please enter item description.</p>
                                                    )}
                                                </td>
                                                <td className="py-3 px-2">
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        min="0.01"
                                                        className="w-full text-center rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                                        value={item.quantity}
                                                        onChange={e => handleItemChange(index, 'quantity', e.target.value)}
                                                        required
                                                    />
                                                </td>
                                                <td className="py-3 pl-2 pr-4">
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition font-mono"
                                                        value={item.unit_price}
                                                        onChange={e => handleItemChange(index, 'unit_price', e.target.value)}
                                                        required
                                                    />
                                                </td>
                                                <td className="py-3 text-right font-mono font-bold text-gray-900 dark:text-gray-100">
                                                    {formatCurrency((item.quantity || 0) * (item.unit_price || 0))}
                                                </td>
                                                <td className="py-3 text-center">
                                                    <button
                                                        type="button"
                                                        disabled={data.items.length === 1}
                                                        onClick={() => removeItemRow(index)}
                                                        className="p-2 text-red-500 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                                                        title="Delete Item"
                                                    >
                                                        <svg className="w-4 h-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Card Layout */}
                            <div className="md:hidden space-y-4">
                                {data.items.map((item, index) => (
                                    <div key={index} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-150 dark:border-gray-800 space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Item #{index + 1}</span>
                                            <button
                                                type="button"
                                                disabled={data.items.length === 1}
                                                onClick={() => removeItemRow(index)}
                                                className="text-xs font-bold text-red-500 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-30"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Item Description</label>
                                            <input
                                                type="text"
                                                className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                                placeholder="e.g. System Development..."
                                                value={item.description}
                                                onChange={e => handleItemChange(index, 'description', e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Quantity</label>
                                                <input
                                                    type="number"
                                                    step="any"
                                                    min="0.01"
                                                    className="w-full text-center rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                                    value={item.quantity}
                                                    onChange={e => handleItemChange(index, 'quantity', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Unit Price (RM)</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition font-mono"
                                                    value={item.unit_price}
                                                    onChange={e => handleItemChange(index, 'unit_price', e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-2 border-t border-gray-150 dark:border-gray-800">
                                            <span className="text-xs text-gray-400 font-semibold">Total:</span>
                                            <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                                                {formatCurrency((item.quantity || 0) * (item.unit_price || 0))}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Sidebar */}
                    <div className="space-y-6">
                        {/* Date Details Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Period & Dates
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Issue Date *
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.issue_date}
                                        onChange={e => setData('issue_date', e.target.value)}
                                        required
                                    />
                                    {errors.issue_date && <p className="text-red-500 text-xs mt-1">{errors.issue_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Due Date *
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 text-sm shadow-sm transition"
                                        value={data.due_date}
                                        onChange={e => setData('due_date', e.target.value)}
                                        required
                                    />
                                    {errors.due_date && <p className="text-red-500 text-xs mt-1">{errors.due_date}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Calculation Summary Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Financial Summary
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
                                    <span>Subtotal</span>
                                    <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{formatCurrency(subtotal)}</span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-gray-500 dark:text-gray-400">SST (%)</span>
                                    <div className="relative rounded-md shadow-sm w-24">
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition py-1"
                                            value={data.tax_rate}
                                            onChange={e => setData('tax_rate', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
                                    <span>SST Amount ({data.tax_rate}%)</span>
                                    <span className="font-mono font-semibold text-gray-950 dark:text-gray-100">{formatCurrency(taxAmount)}</span>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-gray-500 dark:text-gray-400">Discount (RM)</span>
                                    <div className="relative rounded-md shadow-sm w-28">
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="w-full text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition py-1 font-mono"
                                            value={data.discount}
                                            onChange={e => setData('discount', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-gray-150 dark:border-gray-800 pt-3 flex justify-between items-center">
                                    <span className="text-base font-bold text-gray-900 dark:text-gray-100">Net Total</span>
                                    <span className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400">
                                        {formatCurrency(total)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Notes and Terms Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
                                Notes & Terms
                            </h3>
                            <textarea
                                className="w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition"
                                placeholder="e.g. Payment terms within 14 days..."
                                rows="3"
                                value={data.notes}
                                onChange={e => setData('notes', e.target.value)}
                            />
                        </div>

                        {/* Form Action Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition"
                            >
                                {processing ? 'Saving...' : 'Submit & Create Invoice'}
                            </button>
                            <Link
                                href={route('invoices.index')}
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
