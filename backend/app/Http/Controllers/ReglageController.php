<?php

namespace App\Http\Controllers;

use App\Services\ParametreService;
use Illuminate\Http\JsonResponse;

/** Reglages metier utiles a l'affichage (delais), lus dans la table parametre. */
class ReglageController extends Controller
{
    public function __construct(private readonly ParametreService $parametreService) {}

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->parametreService->reglagesPublics()]);
    }
}
