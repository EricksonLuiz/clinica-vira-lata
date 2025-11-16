<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * @OA\PathItem(
 *   path="/api/auth/register",
 *   @OA\Post(
 *     operationId="authRegister",
 *     tags={"Auth"},
 *     summary="Registrar usuário",
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         required={"name","email","password"},
 *         @OA\Property(property="name", type="string", example="Admin"),
 *         @OA\Property(property="email", type="string", format="email", example="admin@clinica.test"),
 *         @OA\Property(property="password", type="string", example="senha123")
 *       )
 *     ),
 *     @OA\Response(response=201, description="Registrado")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/auth/login",
 *   @OA\Post(
 *     operationId="authLogin",
 *     tags={"Auth"},
 *     summary="Login",
 *     @OA\RequestBody(required=true,
 *       @OA\JsonContent(
 *         required={"email","password"},
 *         @OA\Property(property="email", type="string", format="email", example="admin@clinica.test"),
 *         @OA\Property(property="password", type="string", example="senha123")
 *       )
 *     ),
 *     @OA\Response(response=200, description="OK")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/auth/me",
 *   @OA\Get(
 *     operationId="authMe",
 *     tags={"Auth"},
 *     summary="Usuário autenticado",
 *     security={{"bearer":{}}},
 *     @OA\Response(response=200, description="OK")
 *   )
 * )
 * @OA\PathItem(
 *   path="/api/auth/logout",
 *   @OA\Post(
 *     operationId="authLogout",
 *     tags={"Auth"},
 *     summary="Logout",
 *     security={{"bearer":{}}},
 *     @OA\Response(response=204, description="Sem conteúdo")
 *   )
 * )
 */
class AuthController extends Controller
{
    public function register(Request $request)
    {
        $dados = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);
        $user = User::create([
            'name' => $dados['name'],
            'email' => $dados['email'],
            'password' => Hash::make($dados['password']),
        ]);
        $token = $user->createToken('api')->plainTextToken;
        return response()->json(['token' => $token, 'user' => $user], 201);
    }

    public function login(Request $request)
    {
    $dados = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);
    $user = User::where('email', $dados['email'])->first();
    if (!$user || !Hash::check($dados['password'], $user->password)) {
            return response()->json(['message' => 'Credenciais inválidas'], 401);
        }
        $token = $user->createToken('api')->plainTextToken;
        return ['token' => $token, 'user' => $user];
    }

    public function me(Request $request)
    {
        return $request->user();
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->noContent();
    }
}
