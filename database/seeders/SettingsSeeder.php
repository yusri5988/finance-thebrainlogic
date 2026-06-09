<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'company_name' => 'BrainLogic Solution',
            'company_tagline' => 'System Development, Cloud & DevOps',
            'company_address' => 'Level 8, Mercu 2, KL Eco City',
            'company_city' => 'Kuala Lumpur',
            'company_postcode' => '59200',
            'company_state' => 'Wilayah Persekutuan',
            'company_country' => 'Malaysia',
            'company_email' => '',
            'company_phone' => '',
            'finance_team' => 'BrainLogic Finance Team',
            'accounts_team' => 'BrainLogic Accounts',
            'finance_admin' => 'BrainLogic Finance Admin',
        ];

        foreach ($defaults as $key => $value) {
            Setting::setValue($key, $value);
        }
    }
}
