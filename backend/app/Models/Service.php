<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   schema="Service",
 *   description="Serviço oferecido pela clínica. A duração em minutos é usada para calcular automaticamente o término do agendamento. Restrição: não é possível excluir um serviço vinculado a agendamentos.",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string", description="Nome do serviço"),
 *   @OA\Property(property="duration_minutes", type="integer", description="Duração padrão em minutos usada para calcular fim do agendamento"),
 * )
 */
class Service extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'duration_minutes'];

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }
}
