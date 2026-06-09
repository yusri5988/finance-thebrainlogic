<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\ProcessLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        ProcessLogger::start('Auth', 'Login', 'authenticate');
        $request->authenticate();
        ProcessLogger::success('Auth', 'Login', 'authenticate');

        ProcessLogger::success('Auth', 'Login', 'regenerate_session');
        $request->session()->regenerate();
        ProcessLogger::success('Auth', 'Login', 'regenerate_session');

        ProcessLogger::completed('Auth', 'Login', [
            'email' => $request->email,
        ]);

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        ProcessLogger::start('Auth', 'Logout', 'logout');
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();
        ProcessLogger::success('Auth', 'Logout', 'logout');
        ProcessLogger::completed('Auth', 'Logout');

        return redirect('/');
    }
}
