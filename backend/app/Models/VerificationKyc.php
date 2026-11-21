<?php

namespace App\Models;

use App\Enums\StatutKyc;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VerificationKyc extends Model
{
    protected $table = 'verification_kyc';

    protected $primaryKey = 'id_kyc';

    public $timestamps = false;

    protected $fillable = [
        'chemin_cin_recto',
        'chemin_cin_verso',
        'chemin_selfie',
        'chemin_justificatif_activite',
        'statut',
        'motif_a_completer',
        'pieces_a_completer',
        'date_decision',
        'id_utilisateur',
        'id_admin',
    ];

    protected function casts(): array
    {
        return [
            'statut' => StatutKyc::class,
            'pieces_a_completer' => 'array',
            'date_soumission' => 'datetime',
            'date_decision' => 'datetime',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_utilisateur', 'id_utilisateur');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Administrateur::class, 'id_admin', 'id_admin');
    }
}
