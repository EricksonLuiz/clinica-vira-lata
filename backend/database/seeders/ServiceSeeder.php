<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        Service::firstOrCreate(['name' => 'Consulta'], [
            'duration_minutes' => 30,
        ]);
        Service::firstOrCreate(['name' => 'Banho'], [
            'duration_minutes' => 60,
        ]);
        Service::firstOrCreate(['name' => 'Vacinação'], [
            'duration_minutes' => 20,
        ]);
    }
}
