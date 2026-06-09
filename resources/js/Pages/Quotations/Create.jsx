import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create({ clients }) {
    const { data, setData, post, processing, errors } = useForm({
        client_id: '',
        customer_name: '',
        customer_email: '',
        customer_address: '',
        issue_date: new Date().toISOString().split('T')[0],
        valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        tax_rate: 0.00,
        discount: 0.00,
        notes: '',
        items: [{ description: '', quantity: 1, unit_price: 0.00 }],
    });

    const [subtotal, setSubtotal] = useState(0);
    const [taxAmount, setTaxAmount] = useState(0);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        let sub = 0;
        data.items.forEach(item => {
            sub += (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
        });
        const tax = sub * ((parseFloat(data.tax_rate) || 0) / 100);
        const disc = parseFloat(data.discount) || 0;
        setSubtotal(sub);
        setTaxAmount(tax);
        setTotal(Math.max(0, sub + tax - disc));
    }, [data.items, data.tax_rate, data.discount]);

    const handleClientSelect = (clientId) => {
        setData('client_id', clientId);
        if (clientId) {
            const selectedClient = clients.find(c => c.id === parseInt(clientId));
            if (selectedClient) {
                setData(d => ({
                    ...d,
                    client_id: clientId,
                    customer_name: selectedClient.name,
                    customer_email: selectedClient.email || '',
                    customer_address: selectedClient.address || '',
                }));
            }
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        setData('items', newItems);
    };

    const addItemRow = () => setData('items', [...data.items, { description: '', quantity: 1, unit_price: 0.00 }]);
    const removeItemRow = (index) => {
        if (data.items.length > 1) setData('items', data.items.filter((_, i) => i !== index));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('quotations.store'));
    };

    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Create New Quotation</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Prepare quotation for client. Can be converted to invoice after approval.</p>
                    </div>
                    <Link href={route('quotations.index')} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">
                        ← Back to List
                    </Link>
                </div>
            }
        >
            <Head title="Create Quotation" />

            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Client Selector & Customer Info */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Client Information</h3>
                            </div>

                            {/* Client Dropdown */}
                            {clients.length > 0 && (
                                <div>
                                    <label className={labelClass}>Select Client (Auto-Fill)</label>
                                    <select
                                        className={inputClass}
                                        value={data.client_id}
                                        onChange={e => handleClientSelect(e.target.value)}
                                    >
                                        <option value="">— Select client or fill manually —</option>
                                        {clients.map(client => (
                                            <option key={client.id} value={client.id}>{client.name}</option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-400 mt-1">Select client to auto-fill name, email and address.</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Client Name *</label>
                                    <input type="text" className={inputClass} placeholder="e.g. ABC Company Sdn Bhd" value={data.customer_name} onChange={e => setData('customer_name', e.target.value)} required />
                                    {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Client Email</label>
                                    <input type="email" className={inputClass} placeholder="billing@customer.com" value={data.customer_email} onChange={e => setData('customer_email', e.target.value)} />
                                    {errors.customer_email && <p className="text-red-500 text-xs mt-1">{errors.customer_email}</p>}
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Client Address</label>
                                    <textarea className={inputClass} rows={2} placeholder="Full client address..." value={data.customer_address} onChange={e => setData('customer_address', e.target.value)} />
                                </div>
                            </div>
                        </div>

                        {/* Line Items Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Service Items</h3>
                                </div>
                                <button type="button" onClick={addItemRow} className="text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 transition">
                                    + Add Row
                                </button>
                            </div>

                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                            <th className="pb-3 w-7/12">Service Description</th>
                                            <th className="pb-3 w-1/12 text-center">Quantity</th>
                                            <th className="pb-3 w-2/12 text-right">Price (RM)</th>
                                            <th className="pb-3 w-2/12 text-right">Total (RM)</th>
                                            <th className="pb-3 w-1/12"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                        {data.items.map((item, index) => (
                                            <tr key={index}>
                                                <td className="py-3 pr-4">
                                                    <input type="text" className={inputClass} placeholder="e.g. Web System Development..." value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} required />
                                                    {errors[`items.${index}.description`] && <p className="text-red-500 text-xs mt-1">Please fill in description.</p>}
                                                </td>
                                                <td className="py-3 px-2">
                                                    <input type="number" step="any" min="0.01" className={`${inputClass} text-center`} value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} required />
                                                </td>
                                                <td className="py-3 pl-2 pr-4">
                                                    <input type="number" step="0.01" min="0" className={`${inputClass} text-right font-mono`} value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} required />
                                                </td>
                                                <td className="py-3 text-right font-mono font-bold text-gray-900 dark:text-gray-100">
                                                    {fmt((item.quantity || 0) * (item.unit_price || 0))}
                                                </td>
                                                <td className="py-3 text-center">
                                                    <button type="button" disabled={data.items.length === 1} onClick={() => removeItemRow(index)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg disabled:opacity-30 transition">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="md:hidden space-y-4">
                                {data.items.map((item, index) => (
                                    <div key={index} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-150 dark:border-gray-800 space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Item #{index + 1}</span>
                                            <button type="button" disabled={data.items.length === 1} onClick={() => removeItemRow(index)} className="text-xs font-bold text-red-500 disabled:opacity-30">Delete</button>
                                        </div>
                                        <input type="text" className={inputClass} placeholder="Description..." value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} required />
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-gray-500 mb-1 block">Quantity</label>
                                                <input type="number" step="any" min="0.01" className={`${inputClass} text-center`} value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} required />
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-500 mb-1 block">Price (RM)</label>
                                                <input type="number" step="0.01" min="0" className={`${inputClass} text-right font-mono`} value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} required />
                                            </div>
                                        </div>
                                        <div className="flex justify-between border-t border-gray-200 dark:border-gray-800 pt-2">
                                            <span className="text-xs text-gray-400">Total:</span>
                                            <span className="font-mono font-bold">{fmt((item.quantity || 0) * (item.unit_price || 0))}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-6">
                        {/* Dates */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Quotation Period</h3>
                            <div>
                                <label className={labelClass}>Issue Date *</label>
                                <input type="date" className={inputClass} value={data.issue_date} onChange={e => setData('issue_date', e.target.value)} required />
                                {errors.issue_date && <p className="text-red-500 text-xs mt-1">{errors.issue_date}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Valid Until *</label>
                                <input type="date" className={inputClass} value={data.valid_until} onChange={e => setData('valid_until', e.target.value)} required />
                                {errors.valid_until && <p className="text-red-500 text-xs mt-1">{errors.valid_until}</p>}
                            </div>
                        </div>

                        {/* Financial Summary */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Financial Summary</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{fmt(subtotal)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-gray-500">SST (%)</span>
                                    <input type="number" step="0.01" min="0" className="w-24 text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-sm shadow-sm py-1" value={data.tax_rate} onChange={e => setData('tax_rate', e.target.value)} />
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>SST Amount ({data.tax_rate}%)</span>
                                    <span className="font-mono font-semibold">{fmt(taxAmount)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-gray-500">Discount (RM)</span>
                                    <input type="number" step="0.01" min="0" className="w-28 text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-sm shadow-sm py-1 font-mono" value={data.discount} onChange={e => setData('discount', e.target.value)} />
                                </div>
                                <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between items-center">
                                    <span className="font-bold text-gray-900 dark:text-gray-100">Net Total</span>
                                    <span className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400">{fmt(total)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-3">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Notes & Terms</h3>
                            <textarea className={inputClass} rows={3} placeholder="e.g. This price is valid for 30 days from quotation date..." value={data.notes} onChange={e => setData('notes', e.target.value)} />
                        </div>

                        {/* Actions */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button type="submit" disabled={processing} className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition">
                                {processing ? 'Saving...' : 'Save Quotation'}
                            </button>
                            <Link href={route('quotations.index')} className="w-full inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition">
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
