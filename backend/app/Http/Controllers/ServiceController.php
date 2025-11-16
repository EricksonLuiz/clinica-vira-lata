<?php

namespace App\Http\Controllers;

/**
 * @OA\PathItem(
 *   path="/api/services",
 *   @OA\Get(
 *     operationId="servicesIndex",
 *     tags={"Serviços"},
 *     summary="Listar serviços (filtro por nome)",
 *     @OA\Parameter(name="q", in="query", @OA\Schema(type="string")),
 *     @OA\Response(response=200, description="Lista paginada")
 *   ),
 *   @OA\Post(
 *     operationId="servicesStore",
 *     tags={"Serviços"},
 *     summary="Criar serviço (duração obrigatória usada no cálculo do fim do agendamento; sem campo descrição)",
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         required={"name","duration_minutes"},
 *         @OA\Property(property="name", type="string", example="Consulta"),
 *         @OA\Property(property="duration_minutes", type="integer", example=30)
 *       )
 *     ),
 *     @OA\Response(response=201, description="Criado")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/services/{id}",
 *   @OA\Get(
 *     operationId="servicesShow",
 *     tags={"Serviços"},
 *     summary="Detalhar serviço",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=200, description="OK")
 *   ),
 *   @OA\Put(
 *     operationId="servicesUpdate",
 *     tags={"Serviços"},
 *     summary="Atualizar serviço (campos parciais; sem campo descrição)",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         @OA\Property(property="name", type="string", example="Banho"),
 *         @OA\Property(property="duration_minutes", type="integer", example=45)
 *       )
 *     ),
 *     @OA\Response(response=200, description="Atualizado")
 *   ),
 *   @OA\Delete(
 *     operationId="servicesDestroy",
 *     tags={"Serviços"},
 *     summary="Excluir serviço (bloqueado se vinculado a agendamentos)",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=204, description="Sem conteúdo"),
 *     @OA\Response(response=422, description="Não é possível excluir: serviço em uso em agendamentos")
 *   )
 * )
 */

use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $consulta = Service::query();
        if ($termo = $request->query('q')) {
            $consulta->where('name', 'ilike', "%$termo%");
        }
        return $consulta->orderBy('name')->paginate(10);
    }

    public function store(Request $request)
    {
        $dados = $request->validate([
            'name' => 'required|string|max:255',
            'duration_minutes' => 'required|integer|min:5|max:480',
        ]);
    $service = Service::create($dados);
        return response()->json($service, 201);
    }

    public function show(Service $service)
    {
        return $service;
    }

    public function update(Request $request, Service $service)
    {
        $dados = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'duration_minutes' => 'sometimes|required|integer|min:5|max:480',
        ]);
    $service->update($dados);
        return $service;
    }

    public function destroy(Service $service)
    {
        if ($service->appointments()->exists()) {
            return response()->json([
                'message' => 'Não é possível excluir: este serviço está vinculado a agendamentos.'
            ], 422);
        }

        $service->delete();
        return response()->noContent();
    }
}
