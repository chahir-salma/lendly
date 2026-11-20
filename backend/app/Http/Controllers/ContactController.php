<?php

namespace App\Http\Controllers;

use App\Http\Requests\Contact\EnvoyerMessageContactRequest;
use App\Services\ContactService;
use Illuminate\Http\JsonResponse;

class ContactController extends Controller
{
    public function __construct(private readonly ContactService $contactService) {}

    public function store(EnvoyerMessageContactRequest $request): JsonResponse
    {
        $this->contactService->envoyer($request->validated());

        return response()->json([
            'message' => 'Merci ! Votre message a bien ete envoye, nous vous repondrons rapidement.',
        ]);
    }
}
