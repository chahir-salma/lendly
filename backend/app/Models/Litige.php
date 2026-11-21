<?php

namespace App\Models;

use App\Enums\StatutLitige;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Litige extends Model
{
    protected $table = 'litige';

    protected $primaryKey = 'id_litige';

    public $timestamps = false;

    protected $fillable = [
        'motif',
        'description',
        'statut',
        'resolution',
        'date_cloture',
        'id_reservation',
        'id_demandeur',
        'id_admin',
    ];

    protected function casts(): array
    {
        return [
            'statut' => StatutLitige::class,
            'date_ouverture' => 'datetime',
            'date_cloture' => 'datetime',
        ];
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class, 'id_reservation', 'id_reservation');
    }

    public function demandeur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_demandeur', 'id_utilisateur');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Administrateur::class, 'id_admin', 'id_admin');
    }
}
