<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\InscriptionRequest;
use App\Http\Resources\UtilisateurResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function register(InscriptionRequest $request): JsonResponse
    {
        $utilisateur = $this->authService->register($request->validated());

        Auth::login($utilisateur);
        $request->session()->regenerate();

        return (new UtilisateurResource($utilisateur))
            ->response()
            ->setStatusCode(201);
    }
}
