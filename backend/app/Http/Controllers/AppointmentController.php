<?php

namespace App\Http\Controllers;

/**
 * @OA\PathItem(
 *   path="/api/appointments",
 *   @OA\Get(
 *     operationId="appointmentsIndex",
 *     tags={"Agendamentos"},
 *     summary="Listar agendamentos (filtro por dia local)",
 *     @OA\Parameter(name="date", in="query", @OA\Schema(type="string", format="date")),
 *     @OA\Response(response=200, description="Lista paginada")
 *   ),
 *   @OA\Post(
 *     operationId="appointmentsStore",
 *     tags={"Agendamentos"},
 *     summary="Criar agendamento (fim calculado automaticamente; ignora ends_at; previne conflitos de horário)",
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         required={"pet_id","service_id","starts_at"},
 *         @OA\Property(property="pet_id", type="integer", example=1),
 *         @OA\Property(property="service_id", type="integer", example=2),
 *         @OA\Property(property="starts_at", type="string", format="date-time", example="2025-11-20T14:00:00-03:00")
 *       )
 *     ),
 *     @OA\Response(response=201, description="Criado")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/appointments/{id}",
 *   @OA\Get(
 *     operationId="appointmentsShow",
 *     tags={"Agendamentos"},
 *     summary="Detalhar agendamento",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=200, description="OK")
 *   ),
 *   @OA\Put(
 *     operationId="appointmentsUpdate",
 *     tags={"Agendamentos"},
 *     summary="Atualizar agendamento (recalcula fim automaticamente; valida conflitos)",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         @OA\Property(property="starts_at", type="string", format="date-time", example="2025-11-21T10:30:00-03:00")
 *       )
 *     ),
 *     @OA\Response(response=200, description="Atualizado")
 *   ),
 *   @OA\Delete(
 *     operationId="appointmentsDestroy",
 *     tags={"Agendamentos"},
 *     summary="Excluir agendamento",
 *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
 *     @OA\Response(response=204, description="Sem conteúdo")
 *   )
 * )
 */

use App\Models\Appointment;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    private function parseToUtc(string $valor)
    {
        // Ajuste para corrigir UTC, estava dando variações de horário em alguns casos registros
        $temTz = preg_match('/Z|[\+\-]\d{2}:?\d{2}$/', $valor) === 1;
        if ($temTz) {
            return Carbon::parse($valor)->utc();
        }
        $tz = config('app.timezone', 'UTC');
        return Carbon::parse($valor, $tz)->utc();
    }
    public function index(Request $request)
    {
        $consulta = Appointment::with(['pet', 'service']);
        if ($data = $request->query('date')) {
            try {
                $tz = config('app.timezone', 'UTC');
                $inicioLocal = Carbon::createFromFormat('Y-m-d', $data, $tz)->startOfDay();
                $fimLocal = (clone $inicioLocal)->addDay();
                $inicioUtc = $inicioLocal->clone()->utc();
                $fimUtc = $fimLocal->clone()->utc();
                $consulta->whereBetween('starts_at', [
                    $inicioUtc->toDateTimeString(),
                    $fimUtc->toDateTimeString(),
                ]);
            } catch (\Throwable $e) {
                $consulta->whereDate('starts_at', $data);  //caso erro, mantém filtro simples
            }
        }
        return $consulta->orderBy('starts_at', 'asc')->paginate(10);
    }

    public function store(Request $request)
    {
        $dados = $request->validate([
            'pet_id' => 'required|exists:pets,id',
            'service_id' => 'required|exists:services,id',
            'starts_at' => 'required|date|after:now',
        ]);

        $inicioUtc = $this->parseToUtc($dados['starts_at']);
        $service = Service::find($dados['service_id']); // define hora fim com base no serviço
        $duration = $service?->duration_minutes;
        if (!is_int($duration) || $duration <= 0) {
            return response()->json(['message' => 'Serviço sem duração configurada.'], 422);
        }
        // calcula o término com base na duração do serviço
        $fimUtc = $inicioUtc->clone()->addMinutes($duration);
        $dados['starts_at'] = $inicioUtc->toDateTimeString();
        $dados['ends_at'] = $fimUtc->toDateTimeString();

        // regra de negocio para agendamento já existente
        $horarioReservado = Appointment::where(function ($q) use ($dados) {
            $q->where('starts_at', '<', $dados['ends_at'])
                ->where('ends_at', '>', $dados['starts_at']);
        })
            ->exists();
        if ($horarioReservado) {
            return response()->json(['message' => 'Conflito de agenda neste horário.'], 422);
        }

        $appointment = Appointment::create($dados);
        return response()->json($appointment->load(['pet', 'service']), 201);
    }

    public function show(Appointment $appointment)
    {
        return $appointment->load(['pet', 'service']);
    }

    public function update(Request $request, Appointment $appointment)
    {
        $dados = $request->validate([
            'starts_at' => 'sometimes|required|date|after:now',
        ]);

        $novoInicioUtc = array_key_exists('starts_at', $dados)
            ? $this->parseToUtc($dados['starts_at'])
            : Carbon::parse($appointment->starts_at)->utc();
        // recalcular o término usando duração do serviço atual
        $service = $appointment->service ?? Service::find($appointment->service_id);
        $duration = $service?->duration_minutes;
        if (!is_int($duration) || $duration <= 0) {
            return response()->json(['message' => 'Serviço sem duração configurada.'], 422);
        }
        $novoFimUtc = $novoInicioUtc->clone()->addMinutes($duration);
        $dados['ends_at'] = $novoFimUtc->toDateTimeString();
        $dados['starts_at'] = $novoInicioUtc->toDateTimeString();

        // Regra de negocio horario reservado no update.
        $horarioReservado = Appointment::where('id', '!=', $appointment->id)
            ->where(function ($q) use ($novoInicioUtc, $novoFimUtc) {
                $q->where('starts_at', '<', $novoFimUtc->toDateTimeString())
                    ->where('ends_at', '>', $novoInicioUtc->toDateTimeString());
            })
            ->exists();
        if ($horarioReservado) {
            return response()->json(['message' => 'Conflito de agenda neste horário.'], 422);
        }

        $appointment->update($dados);
        return $appointment->load(['pet', 'service']);
    }

    public function destroy(Appointment $appointment)
    {
        $appointment->delete();
        return response()->noContent();
    }
}
