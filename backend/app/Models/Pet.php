<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @OA\Schema(
 *   schema="Pet",
 *   description="Registro de um pet. Restrição: não é possível excluir um pet que possui agendamentos vinculados.",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string", description="Nome do pet"),
 *   @OA\Property(property="species", type="string", description="Espécie (enum)", enum={"Canino","Felino","Marinho","Roedor","Rural"}),
 * )
 */
class Pet extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'species'];

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }
}
