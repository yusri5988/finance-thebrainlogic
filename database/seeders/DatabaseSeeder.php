<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed default company settings
        $this->call(SettingsSeeder::class);

        // 2. Create a default developer user
        User::updateOrCreate(
            ['email' => 'yusrinetwork@gmail.com'],
            [
                'name' => 'IT Finance Developer',
                'role' => 'developer',
                'password' => Hash::make('123456'),
            ]
        );

        // 3. Create a default user
        User::updateOrCreate(
            ['email' => 'fasihah037@gmail.com'],
            [
                'name' => 'Fasihah Finance User',
                'role' => 'user',
                'password' => Hash::make('123456'),
            ]
        );
    }
}
