<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategorieResource;
use App\Services\CategorieService;
use Illuminate\Http\JsonResponse;

class CategorieController extends Controller
{
    public function __construct(private readonly CategorieService $categorieService) {}

    public function index(): JsonResponse
    {
        return CategorieResource::collection($this->categorieService->lister())->response();
    }
}
