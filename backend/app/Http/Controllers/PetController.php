<?php

namespace App\Http\Controllers;

/**
 * @OA\PathItem(
 *   path="/api/pets",
 *   @OA\Get(
 *     operationId="petsIndex",
 *     tags={"Pets"},
 *     summary="Listar pets (paginado)",
 *
 *     @OA\Response(response=200, description="Lista paginada")
 *   ),
 *   @OA\Post(
 *     operationId="petsStore",
 *     tags={"Pets"},
 *     summary="Criar pet (espécie deve estar no enum; sem raça ou data nascimento)",
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         required={"name","species"},
 *         @OA\Property(property="name", type="string", example="Rex"),
 *         @OA\Property(property="species", type="string", example="Canino")
 *       )
 *     ),
 *     @OA\Response(response=201, description="Criado")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/pets/{id}",
 *   @OA\Get(
 *     operationId="petsShow",
 *     tags={"Pets"},
 *     summary="Detalhar pet",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=200, description="OK")
 *   ),
 *   @OA\Put(
 *     operationId="petsUpdate",
 *     tags={"Pets"},
 *     summary="Atualizar pet (campos parciais; apenas name/species)",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         @OA\Property(property="name", type="string", example="Rex"),
 *         @OA\Property(property="species", type="string", example="Felino")
 *       )
 *     ),
 *     @OA\Response(response=200, description="Atualizado")
 *   ),
 *   @OA\Delete(
 *     operationId="petsDestroy",
 *     tags={"Pets"},
 *     summary="Excluir pet (bloqueado se possuir agendamentos)",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=204, description="Sem conteúdo"),
 *     @OA\Response(response=422, description="Não é possível excluir: pet possui agendamentos")
 *   )
 * )
 */

use App\Models\Pet;
use Illuminate\Http\Request;

class PetController extends Controller
{
    public function index(Request $request)
    {
    $consulta = Pet::query();
        return $consulta->paginate(10);
    }

    public function store(Request $request)
    {
        $dados = $request->validate([
            'name' => 'required|string',
            'species' => 'required|string|in:Canino,Felino,Marinho,Roedor,Rural',
        ]);
    $pet = Pet::create($dados);
        return response()->json($pet, 201);
    }

    public function show(Pet $pet)
    {
    return $pet;
    }

    public function update(Request $request, Pet $pet)
    {
        $dados = $request->validate([
            'name' => 'sometimes|required|string',
            'species' => 'sometimes|required|string|in:Canino,Felino,Marinho,Roedor,Rural',
        ]);
    $pet->update($dados);
        return $pet;
    }

    public function destroy(Pet $pet)
    {
        // Se houver agendamentos vinculados, não permite excluir
        if ($pet->appointments()->exists()) {
            return response()->json([
                'message' => 'Não é possível excluir: este pet possui agendamentos cadastrados. Exclua os agendamentos antes de remover o pet.'
            ], 422);
        }

        $pet->delete();
        return response()->noContent();
    }
}
