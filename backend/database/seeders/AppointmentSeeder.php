<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Pet;
use App\Models\Service;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class AppointmentSeeder extends Seeder
{
    public function run(): void
    {
        $rex = Pet::firstOrCreate(['name' => 'Rex'], ['species' => 'Canino']);
        $mimi = Pet::firstOrCreate(['name' => 'Mimi'], ['species' => 'Felino']);
        $consulta = Service::firstOrCreate(['name' => 'Consulta'], ['duration_minutes' => 30]);

        // Agendamento 1: Rex amanhã às 14:00
        $start1 = Carbon::now()->addDay()->setTime(14, 0, 0)->toISOString();
        Appointment::firstOrCreate([
            'pet_id' => $rex->id,
            'service_id' => $consulta->id,
            'starts_at' => $start1,
        ], [
            'ends_at' => Carbon::parse($start1)->addMinutes(30)->toISOString(),
        ]);

        // Agendamento 2: Mimi depois de amanhã às 10:00 (dia diferente, evita conflito global)
        $start2 = Carbon::now()->addDays(2)->setTime(10, 0, 0)->toISOString();
        Appointment::firstOrCreate([
            'pet_id' => $mimi->id,
            'service_id' => $consulta->id,
            'starts_at' => $start2,
        ], [
            'ends_at' => Carbon::parse($start2)->addMinutes(30)->toISOString(),
        ]);
    }
}
