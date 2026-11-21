<?php

namespace App\Models;

use App\Enums\Participant;
use App\Enums\StatutReservation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reservation extends Model
{
    protected $table = 'reservation';

    protected $primaryKey = 'id_reservation';

    public $timestamps = false;

    protected $fillable = [
        'date_debut',
        'date_fin',
        'nombre_jours',
        'prix_total',
        'taux_commission',
        'montant_commission',
        'statut',
        'date_reponse',
        'date_annulation',
        'annulee_par',
        'id_emprunteur',
        'id_annonce',
    ];

    protected function casts(): array
    {
        return [
            'statut' => StatutReservation::class,
            'date_debut' => 'date',
            'date_fin' => 'date',
            'date_creation' => 'datetime',
            'date_reponse' => 'datetime',
            'date_annulation' => 'datetime',
            'annulee_par' => Participant::class,
            'prix_total' => 'decimal:2',
            'taux_commission' => 'decimal:2',
            'montant_commission' => 'decimal:2',
        ];
    }

    public function litiges(): HasMany
    {
        return $this->hasMany(Litige::class, 'id_reservation', 'id_reservation');
    }

    public function emprunteur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_emprunteur', 'id_utilisateur');
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class, 'id_annonce', 'id_annonce');
    }
}
