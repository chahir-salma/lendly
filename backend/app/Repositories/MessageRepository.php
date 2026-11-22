<?php

namespace App\Repositories;

use App\Models\Message;
use App\Repositories\Contracts\MessageRepositoryInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class MessageRepository implements MessageRepositoryInterface
{
    public function create(array $donnees): Message
    {
        return Message::create($donnees);
    }

    public function page(int $idConversation, ?int $avantIdMessage, int $nombre): Collection
    {
        return Message::query()
            ->where('id_conversation', $idConversation)
            ->when($avantIdMessage, fn (Builder $requete) => $requete->where('id_message', '<', $avantIdMessage))
            ->orderByDesc('id_message')
            ->limit($nombre)
            ->get();
    }

    public function nombreNonLusDans(int $idConversation, int $idDestinataire): int
    {
        return Message::query()
            ->where('id_conversation', $idConversation)
            ->where('id_expediteur', '!=', $idDestinataire)
            ->whereNull('lu_le')
            ->count();
    }

    public function nombreNonLus(int $idUtilisateur): int
    {
        return Message::query()
            ->whereNull('lu_le')
            ->where('id_expediteur', '!=', $idUtilisateur)
            ->whereHas('conversation', fn (Builder $conversation) => $conversation
                ->where('id_initiateur', $idUtilisateur)
                ->orWhereHas('annonce', fn (Builder $annonce) => $annonce->where('id_proprietaire', $idUtilisateur)))
            ->count();
    }

    public function marquerLus(int $idConversation, int $idDestinataire): int
    {
        return Message::query()
            ->where('id_conversation', $idConversation)
            ->where('id_expediteur', '!=', $idDestinataire)
            ->whereNull('lu_le')
            ->update(['lu_le' => now()]);
    }
}
