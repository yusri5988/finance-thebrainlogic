import { usePage } from '@inertiajs/react';

export default function ApplicationLogo(props) {
    const settings = typeof usePage === 'function' ? usePage().props.settings : null;
    const alt = settings?.company_name || 'BrainLogic Solution';

    return (
        <img
            {...props}
            src="/logo.png"
            alt={alt}
        />
    );
}
