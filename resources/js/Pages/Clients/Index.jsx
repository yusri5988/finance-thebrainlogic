import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ clients, filters }) {
    const [search, setSearch] = useState(filters?.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('clients.index'), { search }, { preserveState: true, replace: true });
    };

    const handleDelete = (client) => {
        if (confirm(`Delete client "${client.name}"? This action cannot be undone.`)) {
            router.delete(route('clients.destroy', client.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            Clients
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Manage client data — used for auto-fill invoices and quotations.
                        </p>
                    </div>
                    <Link
                        href={route('clients.create')}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition duration-150"
                    >
+ Add Client
                    </Link>
                </div>
            }
        >
            <Head title="Clients" />

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mb-4 flex gap-2">
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search name, email or phone..."
                    className="flex-1 rounded-lg border-gray-200 dark:border-gray-800 dark:bg-gray-900 text-sm shadow-sm"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-gray-800 dark:bg-gray-700 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700 transition"
                >
                    Search
                </button>
                {filters?.search && (
                    <Link
                        href={route('clients.index')}
                        className="rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Reset
                    </Link>
                )}
            </form>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm dark:border-gray-900 dark:bg-gray-900 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-400 uppercase bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="py-3.5 px-6">Client Name</th>
                                <th className="py-3.5 px-6">Email</th>
                                <th className="py-3.5 px-6">Phone</th>
                                <th className="py-3.5 px-6">Invoices</th>
                                <th className="py-3.5 px-6">Quotations</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-sm">
                            {clients.data.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span>No clients. Click &quot;+ Add Client&quot; to start.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                clients.data.map((client) => (
                                    <tr key={client.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition duration-150">
                                        <td className="py-4 px-6 font-semibold text-gray-900 dark:text-gray-100">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
                                                    {client.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold">{client.name}</div>
                                                    {client.sst_reg_no && (
                                                        <div className="text-xs text-gray-400">SST: {client.sst_reg_no}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-gray-500">{client.email || '—'}</td>
                                        <td className="py-4 px-6 text-gray-500">{client.phone || '—'}</td>
                                        <td className="py-4 px-6">
                                            <Link href={route('invoices.index')} className="text-blue-600 hover:underline font-semibold">
                                                {client.invoices_count} invoices
                                            </Link>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="text-gray-500">{client.quotations_count} quotations</span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                client.is_active
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                            }`}>
                                                {client.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={route('clients.edit', client.id)}
                                                    className="inline-flex items-center text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-3 py-1.5 rounded-lg transition"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(client)}
                                                    className="inline-flex items-center text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-semibold px-3 py-1.5 rounded-lg transition"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {clients.links && clients.links.length > 3 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between dark:border-gray-800">
                        <span className="text-xs text-gray-400">
                            Showing {clients.from || 0} to {clients.to || 0} of {clients.total} clients.
                        </span>
                        <div className="flex gap-1">
                            {clients.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1 text-xs font-semibold rounded ${link.active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'} ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
