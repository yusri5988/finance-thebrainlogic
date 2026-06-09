import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Edit({ quotation, clients }) {
    const { data, setData, put, processing, errors } = useForm({
        client_id: quotation.client_id || '',
        customer_name: quotation.customer_name || '',
        customer_email: quotation.customer_email || '',
        customer_address: quotation.customer_address || '',
        issue_date: quotation.issue_date?.split('T')[0] || '',
        valid_until: quotation.valid_until?.split('T')[0] || '',
        tax_rate: quotation.tax_rate || 0,
        discount: quotation.discount || 0,
        status: quotation.status || 'Draft',
        notes: quotation.notes || '',
        items: quotation.items?.length > 0
            ? quotation.items.map(i => ({ description: i.description, quantity: i.quantity, unit_price: i.unit_price }))
            : [{ description: '', quantity: 1, unit_price: 0 }],
    });

    const [subtotal, setSubtotal] = useState(0);
    const [taxAmount, setTaxAmount] = useState(0);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        let sub = 0;
        data.items.forEach(item => { sub += (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0); });
        const tax = sub * ((parseFloat(data.tax_rate) || 0) / 100);
        const disc = parseFloat(data.discount) || 0;
        setSubtotal(sub); setTaxAmount(tax); setTotal(Math.max(0, sub + tax - disc));
    }, [data.items, data.tax_rate, data.discount]);

    const handleClientSelect = (clientId) => {
        if (clientId) {
            const c = clients.find(cl => cl.id === parseInt(clientId));
            if (c) setData(d => ({ ...d, client_id: clientId, customer_name: c.name, customer_email: c.email || '', customer_address: c.address || '' }));
        } else {
            setData('client_id', '');
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        setData('items', newItems);
    };

    const addItemRow = () => setData('items', [...data.items, { description: '', quantity: 1, unit_price: 0 }]);
    const removeItemRow = (index) => { if (data.items.length > 1) setData('items', data.items.filter((_, i) => i !== index)); };

    const submit = (e) => { e.preventDefault(); put(route('quotations.update', quotation.id)); };
    const fmt = (val) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(val);
    const inputClass = "w-full rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-blue-500 text-sm shadow-sm transition";
    const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Edit Quotation</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Updating <strong className="font-mono">{quotation.quotation_number}</strong></p>
                    </div>
                    <Link href={route('quotations.show', quotation.id)} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 transition">← Back</Link>
                </div>
            }
        >
            <Head title={`Edit — ${quotation.quotation_number}`} />
            <form onSubmit={submit} className="max-w-7xl mx-auto pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Client Information</h3>
                            </div>
                            {clients.length > 0 && (
                                <div>
                                    <label className={labelClass}>Select Client</label>
                                    <select className={inputClass} value={data.client_id} onChange={e => handleClientSelect(e.target.value)}>
                                        <option value="">— Select or fill manually —</option>
                                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Client Name *</label>
                                    <input type="text" className={inputClass} value={data.customer_name} onChange={e => setData('customer_name', e.target.value)} required />
                                    {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input type="email" className={inputClass} value={data.customer_email} onChange={e => setData('customer_email', e.target.value)} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Address</label>
                                    <textarea className={inputClass} rows={2} value={data.customer_address} onChange={e => setData('customer_address', e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Service Items</h3>
                                <button type="button" onClick={addItemRow} className="text-sm font-semibold text-blue-600 hover:text-blue-500 transition">+ Add Row</button>
                            </div>
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full">
                                    <thead><tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs font-bold text-gray-400 uppercase">
                                        <th className="pb-3 w-7/12">Description</th>
                                        <th className="pb-3 w-1/12 text-center">Quantity</th>
                                        <th className="pb-3 w-2/12 text-right">Price (RM)</th>
                                        <th className="pb-3 w-2/12 text-right">Total (RM)</th>
                                        <th className="pb-3 w-1/12"></th>
                                    </tr></thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                        {data.items.map((item, index) => (
                                            <tr key={index}>
                                                <td className="py-3 pr-4"><input type="text" className={inputClass} value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} required /></td>
                                                <td className="py-3 px-2"><input type="number" step="any" min="0.01" className={`${inputClass} text-center`} value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} required /></td>
                                                <td className="py-3 pl-2 pr-4"><input type="number" step="0.01" min="0" className={`${inputClass} text-right font-mono`} value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} required /></td>
                                                <td className="py-3 text-right font-mono font-bold">{fmt((item.quantity || 0) * (item.unit_price || 0))}</td>
                                                <td className="py-3 text-center">
                                                    <button type="button" disabled={data.items.length === 1} onClick={() => removeItemRow(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30 transition">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="md:hidden space-y-4">
                                {data.items.map((item, index) => (
                                    <div key={index} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-150 dark:border-gray-800 space-y-3">
                                        <div className="flex justify-between"><span className="text-xs font-bold text-gray-400 uppercase">Item #{index + 1}</span>
                                            <button type="button" disabled={data.items.length === 1} onClick={() => removeItemRow(index)} className="text-xs font-bold text-red-500 disabled:opacity-30">Delete</button>
                                        </div>
                                        <input type="text" className={inputClass} placeholder="Description..." value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} required />
                                        <div className="grid grid-cols-2 gap-3">
                                            <div><label className="text-xs text-gray-500 mb-1 block">Quantity</label><input type="number" step="any" min="0.01" className={`${inputClass} text-center`} value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} required /></div>
                                            <div><label className="text-xs text-gray-500 mb-1 block">Price (RM)</label><input type="number" step="0.01" min="0" className={`${inputClass} text-right font-mono`} value={item.unit_price} onChange={e => handleItemChange(index, 'unit_price', e.target.value)} required /></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Period & Status</h3>
                            <div><label className={labelClass}>Issue Date *</label><input type="date" className={inputClass} value={data.issue_date} onChange={e => setData('issue_date', e.target.value)} required /></div>
                            <div><label className={labelClass}>Valid Until *</label><input type="date" className={inputClass} value={data.valid_until} onChange={e => setData('valid_until', e.target.value)} required /></div>
                            <div>
                                <label className={labelClass}>Status</label>
                                <select className={inputClass} value={data.status} onChange={e => setData('status', e.target.value)}>
                                    <option value="Draft">Draft</option>
                                    <option value="Sent">Sent</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Financial Summary</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span className="font-mono font-bold text-gray-900 dark:text-gray-100">{fmt(subtotal)}</span></div>
                                <div className="flex items-center justify-between gap-4"><span className="text-gray-500">SST (%)</span><input type="number" step="0.01" min="0" className="w-24 text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-sm shadow-sm py-1" value={data.tax_rate} onChange={e => setData('tax_rate', e.target.value)} /></div>
                                <div className="flex justify-between text-gray-500"><span>SST Amount</span><span className="font-mono font-semibold">{fmt(taxAmount)}</span></div>
                                <div className="flex items-center justify-between gap-4"><span className="text-gray-500">Discount (RM)</span><input type="number" step="0.01" min="0" className="w-28 text-right rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-950 text-sm shadow-sm py-1 font-mono" value={data.discount} onChange={e => setData('discount', e.target.value)} /></div>
                                <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between"><span className="font-bold text-gray-900 dark:text-gray-100">Net Total</span><span className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400">{fmt(total)}</span></div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm space-y-3">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">Notes</h3>
                            <textarea className={inputClass} rows={3} value={data.notes} onChange={e => setData('notes', e.target.value)} placeholder="Notes or terms..." />
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col gap-3">
                            <button type="submit" disabled={processing} className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition">
                                {processing ? 'Saving...' : 'Update Quotation'}
                            </button>
                            <Link href={route('quotations.show', quotation.id)} className="w-full inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition">Cancel</Link>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
