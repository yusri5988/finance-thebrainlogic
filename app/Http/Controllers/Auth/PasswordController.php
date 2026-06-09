<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\ProcessLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class PasswordController extends Controller
{
    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse
    {
        ProcessLogger::start('Auth', 'Update Password', 'validate_password');
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::min(6), 'confirmed'],
        ]);

        ProcessLogger::success('Auth', 'Update Password', 'validate_password');

        ProcessLogger::success('Auth', 'Update Password', 'save_password');
        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);
        ProcessLogger::success('Auth', 'Update Password', 'save_password');

        ProcessLogger::completed('Auth', 'Update Password', [
            'user_id' => $request->user()->id,
        ]);

        return back();
    }
}
