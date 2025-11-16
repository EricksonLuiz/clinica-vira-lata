<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Pet;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AppointmentConflictTest extends TestCase
{
    use RefreshDatabase;

    public function test_prevents_overlapping_across_all_pets_and_allows_back_to_back()
    {
        // Arrange
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $service = Service::create([
            'name' => 'Consulta',
            'duration_minutes' => 30,
        ]);

        $petA = Pet::create(['name' => 'Rex', 'species' => 'canino']);
        $petB = Pet::create(['name' => 'Mimi', 'species' => 'felino']);

        $start = Carbon::now()->addDay()->setTime(14, 0, 0)->utc();
        $end = $start->clone()->addMinutes($service->duration_minutes);

        // Primeira criação deve passar
        $resp1 = $this->postJson('/api/appointments', [
            'pet_id' => $petA->id,
            'service_id' => $service->id,
            'starts_at' => $start->toIso8601String(),
        ]);
        $resp1->assertCreated();

        // Sobreposição no mesmo horário com outro pet deve falhar (422)
        $resp2 = $this->postJson('/api/appointments', [
            'pet_id' => $petB->id,
            'service_id' => $service->id,
            'starts_at' => $start->toIso8601String(),
        ]);
        $resp2->assertStatus(422);

        // Back-to-back (início == fim do anterior) deve passar
        $resp3 = $this->postJson('/api/appointments', [
            'pet_id' => $petB->id,
            'service_id' => $service->id,
            'starts_at' => $end->toIso8601String(),
        ]);
        $resp3->assertCreated();

        // Garantir que há exatamente 2 agendamentos
        $this->assertEquals(2, Appointment::count());
    }
}
