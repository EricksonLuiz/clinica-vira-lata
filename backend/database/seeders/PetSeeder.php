<?php

namespace Database\Seeders;

use App\Models\Pet;
use Illuminate\Database\Seeder;

class PetSeeder extends Seeder
{
    public function run(): void
    {
        Pet::firstOrCreate(['name' => 'Rex'], [
            'species' => 'Canino',
        ]);
        Pet::firstOrCreate(['name' => 'Mimi'], [
            'species' => 'Felino',
        ]);
    }
}
