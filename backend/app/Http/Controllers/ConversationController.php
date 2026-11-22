<?php

namespace App\Http\Controllers;

use App\Http\Requests\Messagerie\EnvoyerMessageRequest;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\MessageResource;
use App\Models\Annonce;
use App\Models\Conversation;
use App\Services\MessagerieService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    public function __construct(private readonly MessagerieService $messagerieService) {}

    public function index(Request $request): JsonResponse
    {
        return ConversationResource::collection($this->messagerieService->conversations($request->user()))
            ->additional(['non_lus' => $this->messagerieService->nombreNonLus($request->user())])
            ->response();
    }

    public function nonLus(Request $request): JsonResponse
    {
        return response()->json(['non_lus' => $this->messagerieService->nombreNonLus($request->user())]);
    }

    /** Conversation deja ouverte par le membre connecte sur cette annonce (ou null). */
    public function pourAnnonce(Request $request, Annonce $annonce): JsonResponse
    {
        $conversation = $this->messagerieService->conversationPourAnnonce($request->user(), $annonce);

        return response()->json(['data' => $conversation ? ['id' => $conversation->id_conversation] : null]);
    }

    /** Premier message depuis une annonce (« Contacter le proprietaire »). */
    public function store(EnvoyerMessageRequest $request, Annonce $annonce): JsonResponse
    {
        $this->authorize('create', [Conversation::class, $annonce]);

        $message = $this->messagerieService->demarrer($request->user(), $annonce, $request->validated('contenu'));

        return (new MessageResource($message))->response()->setStatusCode(201);
    }

    public function show(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $conversation->load(['annonce.photos', 'annonce.proprietaire', 'initiateur']);
        $conversation->non_lus = $this->messagerieService->nombreNonLusDans($conversation, $request->user()->id_utilisateur);

        return (new ConversationResource($conversation))->response();
    }

    public function messages(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);
        $avant = $request->integer('avant') ?: null;

        $messages = $this->messagerieService->messages($conversation, $avant);

        return MessageResource::collection($messages)
            ->additional(['plus_anciens' => $messages->count() === MessagerieService::PAR_PAGE])
            ->response();
    }

    public function envoyer(EnvoyerMessageRequest $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('envoyer', $conversation);

        $message = $this->messagerieService->envoyer($request->user(), $conversation, $request->validated('contenu'));

        return (new MessageResource($message))->response()->setStatusCode(201);
    }

    public function lire(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $this->messagerieService->marquerLus($conversation, $request->user());

        return response()->json(['non_lus' => $this->messagerieService->nombreNonLus($request->user())]);
    }
}
