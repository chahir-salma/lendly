<?php

namespace App\Models;

use App\Enums\StatutReservation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
        ];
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
