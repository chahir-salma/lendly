<?php

namespace App\Http\Controllers;

use App\Http\Resources\SecteurActiviteResource;
use App\Services\SecteurActiviteService;
use Illuminate\Http\JsonResponse;

class SecteurActiviteController extends Controller
{
    public function __construct(private readonly SecteurActiviteService $secteurActiviteService) {}

    public function index(): JsonResponse
    {
        return SecteurActiviteResource::collection($this->secteurActiviteService->lister())->response();
    }
}
