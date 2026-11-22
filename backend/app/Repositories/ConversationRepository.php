<?php

namespace App\Repositories;

use App\Models\Conversation;
use App\Models\Message;
use App\Repositories\Contracts\ConversationRepositoryInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ConversationRepository implements ConversationRepositoryInterface
{
    public function trouverOuCreer(int $idAnnonce, int $idInitiateur): Conversation
    {
        return Conversation::firstOrCreate(['id_annonce' => $idAnnonce, 'id_initiateur' => $idInitiateur]);
    }

    public function trouver(int $idAnnonce, int $idInitiateur): ?Conversation
    {
        return Conversation::query()->where('id_annonce', $idAnnonce)->where('id_initiateur', $idInitiateur)->first();
    }

    public function trouverParId(int $idConversation): ?Conversation
    {
        return Conversation::query()->with(['annonce.proprietaire', 'initiateur'])->find($idConversation);
    }

    public function parParticipant(int $idUtilisateur): Collection
    {
        return Conversation::query()
            ->where(fn (Builder $requete) => $requete
                ->where('id_initiateur', $idUtilisateur)
                ->orWhereHas('annonce', fn (Builder $annonce) => $annonce->where('id_proprietaire', $idUtilisateur)))
            // Seules les conversations avec au moins un message s'affichent.
            ->whereHas('messages')
            ->with(['annonce.photos', 'annonce.proprietaire', 'initiateur', 'dernierMessage'])
            ->withCount(['messages as non_lus' => fn (Builder $message) => $message
                ->whereNull('lu_le')
                ->where('id_expediteur', '!=', $idUtilisateur)])
            ->addSelect(['derniere_activite' => Message::query()
                ->select('date_envoi')
                ->whereColumn('message.id_conversation', 'conversation.id_conversation')
                ->orderByDesc('id_message')
                ->limit(1)])
            ->orderByDesc('derniere_activite')
            ->orderByDesc('id_conversation')
            ->get();
    }
}
