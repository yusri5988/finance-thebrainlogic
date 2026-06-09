import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm, usePage } from '@inertiajs/react';

export default function CompanySettingsForm({ className = '' }) {
    const settings = usePage().props.settings || {};

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            company_name: settings.company_name || 'BrainLogic Solution',
            company_tagline: settings.company_tagline || '',
            company_address: settings.company_address || '',
            company_city: settings.company_city || '',
            company_postcode: settings.company_postcode || '',
            company_state: settings.company_state || '',
            company_country: settings.company_country || '',
            company_email: settings.company_email || '',
            company_phone: settings.company_phone || '',
            finance_team: settings.finance_team || '',
            accounts_team: settings.accounts_team || '',
            finance_admin: settings.finance_admin || '',
        });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.settings'));
    };

    const inputClass = 'mt-1 block w-full';

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Company Settings
                </h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Update your company information shown on invoices, receipts, and official documents.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <InputLabel htmlFor="company_name" value="Company Name" />
                        <TextInput
                            id="company_name"
                            className={inputClass}
                            value={data.company_name}
                            onChange={(e) => setData('company_name', e.target.value)}
                            required
                        />
                        <InputError className="mt-2" message={errors.company_name} />
                    </div>

                    <div className="md:col-span-2">
                        <InputLabel htmlFor="company_tagline" value="Tagline" />
                        <TextInput
                            id="company_tagline"
                            className={inputClass}
                            value={data.company_tagline}
                            onChange={(e) => setData('company_tagline', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_tagline} />
                    </div>

                    <div className="md:col-span-2">
                        <InputLabel htmlFor="company_address" value="Address" />
                        <TextInput
                            id="company_address"
                            className={inputClass}
                            value={data.company_address}
                            onChange={(e) => setData('company_address', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_address} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_city" value="City" />
                        <TextInput
                            id="company_city"
                            className={inputClass}
                            value={data.company_city}
                            onChange={(e) => setData('company_city', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_city} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_postcode" value="Postcode" />
                        <TextInput
                            id="company_postcode"
                            className={inputClass}
                            value={data.company_postcode}
                            onChange={(e) => setData('company_postcode', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_postcode} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_state" value="State" />
                        <TextInput
                            id="company_state"
                            className={inputClass}
                            value={data.company_state}
                            onChange={(e) => setData('company_state', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_state} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_country" value="Country" />
                        <TextInput
                            id="company_country"
                            className={inputClass}
                            value={data.company_country}
                            onChange={(e) => setData('company_country', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_country} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_email" value="Company Email" />
                        <TextInput
                            id="company_email"
                            type="email"
                            className={inputClass}
                            value={data.company_email}
                            onChange={(e) => setData('company_email', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_email} />
                    </div>

                    <div>
                        <InputLabel htmlFor="company_phone" value="Phone Number" />
                        <TextInput
                            id="company_phone"
                            className={inputClass}
                            value={data.company_phone}
                            onChange={(e) => setData('company_phone', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.company_phone} />
                    </div>
                </div>

                <hr className="border-gray-200 dark:border-gray-700" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <InputLabel htmlFor="finance_team" value="Finance Team Label" />
                        <TextInput
                            id="finance_team"
                            className={inputClass}
                            value={data.finance_team}
                            onChange={(e) => setData('finance_team', e.target.value)}
                        />
                        <p className="mt-1 text-xs text-gray-400">Used on receipts & invoices</p>
                        <InputError className="mt-2" message={errors.finance_team} />
                    </div>

                    <div>
                        <InputLabel htmlFor="accounts_team" value="Accounts Team Label" />
                        <TextInput
                            id="accounts_team"
                            className={inputClass}
                            value={data.accounts_team}
                            onChange={(e) => setData('accounts_team', e.target.value)}
                        />
                        <p className="mt-1 text-xs text-gray-400">Used on vouchers</p>
                        <InputError className="mt-2" message={errors.accounts_team} />
                    </div>

                    <div>
                        <InputLabel htmlFor="finance_admin" value="Finance Admin Label" />
                        <TextInput
                            id="finance_admin"
                            className={inputClass}
                            value={data.finance_admin}
                            onChange={(e) => setData('finance_admin', e.target.value)}
                        />
                        <p className="mt-1 text-xs text-gray-400">Default approver name</p>
                        <InputError className="mt-2" message={errors.finance_admin} />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Save Company Settings</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
