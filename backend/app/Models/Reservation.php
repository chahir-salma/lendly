<?php

namespace App\Models;

use App\Enums\Participant;
use App\Enums\StatutReservation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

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
        'date_limite_reponse',
        'delai_annulation_heures',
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
            'date_limite_reponse' => 'datetime',
            'delai_annulation_heures' => 'integer',
            'date_reponse' => 'datetime',
            'date_annulation' => 'datetime',
            'annulee_par' => Participant::class,
            'prix_total' => 'decimal:2',
            'taux_commission' => 'decimal:2',
            'montant_commission' => 'decimal:2',
        ];
    }

    /**
     * Regle de gestion 10 : une annulation par l'emprunteur avant cette date
     * est remboursee automatiquement. Seuil compte depuis le jour de remise
     * a 00:00, avec le delai fige dans la reservation.
     */
    public function limiteAnnulationRemboursee(): Carbon
    {
        return $this->date_debut->copy()->startOfDay()->subHours($this->delai_annulation_heures);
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
