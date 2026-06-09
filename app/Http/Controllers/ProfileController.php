<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\Setting;
use App\Services\ProcessLogger;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        ProcessLogger::start('Profile', 'Update Profile', 'save_data');
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();
        ProcessLogger::success('Profile', 'Update Profile', 'save_data');

        ProcessLogger::completed('Profile', 'Update Profile', [
            'user_id' => $request->user()->id,
            'name' => $request->user()->name,
        ]);

        return Redirect::route('profile.edit');
    }

    /**
     * Update company settings.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        ProcessLogger::start('Profile', 'Update Settings', 'validate_input');
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'company_tagline' => ['nullable', 'string', 'max:255'],
            'company_address' => ['nullable', 'string', 'max:500'],
            'company_city' => ['nullable', 'string', 'max:255'],
            'company_postcode' => ['nullable', 'string', 'max:20'],
            'company_state' => ['nullable', 'string', 'max:255'],
            'company_country' => ['nullable', 'string', 'max:255'],
            'company_email' => ['nullable', 'string', 'email', 'max:255'],
            'company_phone' => ['nullable', 'string', 'max:50'],
            'finance_team' => ['nullable', 'string', 'max:255'],
            'accounts_team' => ['nullable', 'string', 'max:255'],
            'finance_admin' => ['nullable', 'string', 'max:255'],
        ]);

        ProcessLogger::success('Profile', 'Update Settings', 'validate_input');

        ProcessLogger::success('Profile', 'Update Settings', 'save_settings');
        foreach ($validated as $key => $value) {
            Setting::setValue($key, $value ?? '');
        }
        ProcessLogger::success('Profile', 'Update Settings', 'save_settings');

        ProcessLogger::completed('Profile', 'Update Settings', [
            'company_name' => $validated['company_name'],
        ]);

        return Redirect::route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        ProcessLogger::start('Profile', 'Delete Account', 'verify_password');
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        ProcessLogger::success('Profile', 'Delete Account', 'verify_password');

        $user = $request->user();

        Auth::logout();

        ProcessLogger::success('Profile', 'Delete Account', 'delete_user');
        $user->delete();
        ProcessLogger::success('Profile', 'Delete Account', 'delete_user');

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        ProcessLogger::completed('Profile', 'Delete Account', [
            'user_id' => $user->id,
        ]);

        return Redirect::to('/');
    }
}
