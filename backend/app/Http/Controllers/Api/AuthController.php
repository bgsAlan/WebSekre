<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class AuthController extends Controller
{
    /**
     * Register a new user.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Determine user role: only superadmin can assign privileged roles
        $role = 'divisi';
        if (!empty($validated['role'])) {
            $currentUser = $request->user();
            if ($currentUser && $currentUser->isSuperAdmin()) {
                $role = $validated['role'];
            }
        }

        try {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'nim' => $validated['nim'] ?? null,
                'phone_number' => $validated['phone_number'] ?? null,
                'division_id' => $validated['division_id'],
                'role' => $role,
            ]);

            $user->load('division');
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message' => 'Registrasi berhasil.',
                'data' => [
                    'user' => $user,
                    'token' => $token,
                ],
            ], Response::HTTP_CREATED);
        } catch (QueryException $e) {
            // Catch unique constraint violations for email
            if (isset($e->errorInfo[1]) && $e->errorInfo[1] === 1062) {
                return response()->json([
                    'message' => 'Email sudah terdaftar.',
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }

            return response()->json([
                'message' => 'Gagal mendaftarkan pengguna. Terjadi kesalahan pada database.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Terjadi kesalahan pada server saat registrasi.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Authenticate user and issue API token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        if (!Auth::attempt(['email' => $credentials['email'], 'password' => $credentials['password']])) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        /** @var User $user */
        $user = Auth::user();

        if (!$user->is_active) {
            return response()->json([
                'message' => 'Akun Anda dinonaktifkan. Silakan hubungi administrator.',
            ], Response::HTTP_FORBIDDEN);
        }

        $user->load('division');
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ], Response::HTTP_OK);
    }

    /**
     * Revoke current user's access token.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.',
        ], Response::HTTP_OK);
    }

    /**
     * Get authenticated user profile with division.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('division');

        return response()->json([
            'message' => 'Profil pengguna berhasil diambil.',
            'data' => $user,
        ], Response::HTTP_OK);
    }
}
