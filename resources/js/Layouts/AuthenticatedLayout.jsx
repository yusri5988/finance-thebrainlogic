import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;
    const isDeveloper = usePage().props.auth.is_developer;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);
    const [showMoreDrawer, setShowMoreDrawer] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-950 dark:text-gray-100">
            <nav className="border-b border-gray-100 bg-white dark:border-gray-900 dark:bg-gray-900">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/">
                                    <ApplicationLogo className="h-9 w-auto" />
                                </Link>
                            </div>

                            <div className="hidden space-x-8 sm:-my-px sm:ms-10 sm:flex">
                                {isDeveloper ? (
                                    <NavLink
                                        href={route('debug.logs.index')}
                                        active={route().current('debug.*')}
                                    >
                                        Process Logs
                                    </NavLink>
                                ) : (
                                    <>
                                        <NavLink
                                            href={route('dashboard')}
                                            active={route().current('dashboard')}
                                        >
                                            Dashboard
                                        </NavLink>
                                        <NavLink
                                            href={route('clients.index')}
                                            active={route().current('clients.*')}
                                        >
                                            Clients
                                        </NavLink>
                                        <NavLink
                                            href={route('quotations.index')}
                                            active={route().current('quotations.*')}
                                        >
                                            Quotations
                                        </NavLink>
                                        <NavLink
                                            href={route('invoices.index')}
                                            active={route().current('invoices.*')}
                                        >
                                            Invoices
                                        </NavLink>
                                        <NavLink
                                            href={route('receipts.index')}
                                            active={route().current('receipts.*')}
                                        >
                                            Receipts
                                        </NavLink>
                                        <NavLink
                                            href={route('vouchers.index')}
                                            active={route().current('vouchers.*')}
                                        >
                                            Payment Vouchers
                                        </NavLink>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center">
                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none dark:bg-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                                            >
                                                {user.name}

                                                <svg
                                                    className="-me-0.5 ms-2 h-4 w-4"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link
                                            href={route('profile.edit')}
                                        >
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none dark:text-gray-500 dark:hover:bg-gray-900 dark:hover:text-gray-400 dark:focus:bg-gray-900 dark:focus:text-gray-400"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' sm:hidden'
                    }
                >
                    <div className="space-y-1 pb-3 pt-2">
                        {isDeveloper ? (
                            <ResponsiveNavLink
                                href={route('debug.logs.index')}
                                active={route().current('debug.*')}
                            >
                                Process Logs
                            </ResponsiveNavLink>
                        ) : (
                            <>
                                <ResponsiveNavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                >
                                    Dashboard
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('clients.index')}
                                    active={route().current('clients.*')}
                                >
                                    Clients
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('quotations.index')}
                                    active={route().current('quotations.*')}
                                >
                                    Quotations
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('invoices.index')}
                                    active={route().current('invoices.*')}
                                >
                                    Invoices
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('receipts.index')}
                                    active={route().current('receipts.*')}
                                >
                                    Receipts
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('sales.index')}
                                    active={route().current('sales.*')}
                                >
                                    Sales
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('expenses.index')}
                                    active={route().current('expenses.*')}
                                >
                                    Expenses
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('vouchers.index')}
                                    active={route().current('vouchers.*')}
                                >
                                    Payment Vouchers
                                </ResponsiveNavLink>
                            </>
                        )}
                    </div>

                    <div className="border-t border-gray-200 pb-1 pt-4 dark:border-gray-800">
                        <div className="px-4">
                            <div className="text-base font-medium text-gray-800 dark:text-gray-200">
                                {user.name}
                            </div>
                            <div className="text-sm font-medium text-gray-500">
                                {user.email}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')}>
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route('logout')}
                                as="button"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white border-b border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:pb-8 sm:px-6 lg:px-8">
                {children}
            </main>

            {/* Mobile Bottom Navigation Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] sm:hidden pb-[env(safe-area-inset-bottom)]">
                <div className="flex h-16 items-center justify-around px-2">
                    {isDeveloper ? (
                        <Link
                            href={route('debug.logs.index')}
                            className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                route().current('debug.*')
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                            }`}
                        >
                            <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Logs
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={route('dashboard')}
                                className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                    route().current('dashboard')
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                                }`}
                            >
                                <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                                Dashboard
                            </Link>
                            <Link
                                href={route('invoices.index')}
                                className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                    route().current('invoices.*')
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                                }`}
                            >
                                <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Invoices
                            </Link>
                            <Link
                                href={route('receipts.index')}
                                className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                    route().current('receipts.*')
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                                }`}
                            >
                                <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Receipts
                            </Link>
                            <Link
                                href={route('vouchers.index')}
                                className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                    route().current('vouchers.*')
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                                }`}
                            >
                                <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Vouchers
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowMoreDrawer(true)}
                                className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-bold tracking-tight transition ${
                                    showMoreDrawer
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
                                }`}
                            >
                                <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M5 18h12" />
                                </svg>
                                More
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Bottom Drawer Backdrop */}
            {showMoreDrawer && (
                <div
                    className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity sm:hidden"
                    onClick={() => setShowMoreDrawer(false)}
                />
            )}

            {/* Bottom Drawer Content */}
            <div
                className={`fixed inset-x-0 bottom-0 z-50 bg-white dark:bg-gray-900 rounded-t-3xl border-t border-gray-200 dark:border-gray-800 shadow-2xl p-6 transition-transform duration-300 transform sm:hidden pb-[calc(2rem+env(safe-area-inset-bottom))] ${
                    showMoreDrawer ? 'translate-y-0' : 'translate-y-full'
                }`}
            >
                {/* Drag Handle Indicator */}
                <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-6" />

                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                        {isDeveloper ? 'Developer Menu' : 'Additional Menu'}
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                        {isDeveloper ? (
                            <>
                                <Link
                                    href={route('debug.logs.index')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-xs font-bold text-center">Process Logs</span>
                                </Link>

                                <Link
                                    href={route('profile.edit')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span className="text-xs font-bold">My Profile</span>
                                </Link>

                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition"
                                >
                                    <svg className="w-6 h-6 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    <span className="text-xs font-bold">Log Out</span>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={route('clients.index')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    <span className="text-xs font-bold">Clients</span>
                                </Link>

                                <Link
                                    href={route('quotations.index')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-amber-500 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-xs font-bold">Quotations</span>
                                </Link>

                                <Link
                                    href={route('receipts.index')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <span className="text-xs font-bold">Receipts</span>
                                </Link>

                                <Link
                                    href={route('vouchers.index')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-rose-600 dark:text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-xs font-bold text-center">Payment Vouchers</span>
                                </Link>

                                <Link
                                    href={route('profile.edit')}
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 transition"
                                >
                                    <svg className="w-6 h-6 mb-2 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span className="text-xs font-bold">My Profile</span>
                                </Link>

                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    onClick={() => setShowMoreDrawer(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-955 rounded-2xl border border-gray-100 dark:border-gray-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition"
                                >
                                    <svg className="w-6 h-6 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    <span className="text-xs font-bold">Log Out</span>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
