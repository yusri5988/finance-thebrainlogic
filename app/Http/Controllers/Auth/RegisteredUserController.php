<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ProcessLogger;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Auth', 'Register', 'validate_input');
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::min(6)],
        ]);

        ProcessLogger::success('Auth', 'Register', 'validate_input');

        ProcessLogger::success('Auth', 'Register', 'create_user');
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);
        ProcessLogger::success('Auth', 'Register', 'create_user');

        event(new Registered($user));

        Auth::login($user);

        ProcessLogger::completed('Auth', 'Register', [
            'user_id' => $user->id,
            'email' => $user->email,
        ]);

        return redirect(route('dashboard', absolute: false));
    }
}
