<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   schema="Appointment",
 *   description="Agendamento de atendimento. Conflitos globais: nenhum horário pode sobrepor outro. O campo ends_at é sempre calculado a partir da duração do serviço. Horários armazenados em UTC (enviar starts_at com timezone explícito).",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="pet_id", type="integer", description="ID do pet"),
 *   @OA\Property(property="service_id", type="integer", description="ID do serviço"),
 *   @OA\Property(property="starts_at", type="string", format="date-time", description="Início (UTC armazenado)"),
 *   @OA\Property(property="ends_at", type="string", format="date-time", description="Fim calculado automaticamente se omitido"),
 * )
 */
class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'pet_id', 'service_id', 'starts_at', 'ends_at'
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    public function pet()
    {
        return $this->belongsTo(Pet::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}
