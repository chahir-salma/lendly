<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Conversation extends Model
{
    protected $table = 'conversation';

    protected $primaryKey = 'id_conversation';

    public $timestamps = false;

    protected $fillable = [
        'id_initiateur',
        'id_annonce',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'datetime',
        ];
    }

    public function initiateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_initiateur', 'id_utilisateur');
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class, 'id_annonce', 'id_annonce');
    }

    /** Identifiant du proprietaire de l'annonce (l'autre participant). */
    public function idProprietaire(): int
    {
        return $this->annonce->id_proprietaire;
    }

    public function aPourParticipant(int $idUtilisateur): bool
    {
        return $idUtilisateur === $this->id_initiateur || $idUtilisateur === $this->idProprietaire();
    }

    /** L'autre participant de la conversation. */
    public function idInterlocuteur(int $idUtilisateur): int
    {
        return $idUtilisateur === $this->id_initiateur ? $this->idProprietaire() : $this->id_initiateur;
    }

    public function dernierMessage(): HasOne
    {
        return $this->hasOne(Message::class, 'id_conversation', 'id_conversation')->latestOfMany('id_message');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'id_conversation', 'id_conversation');
    }
}
