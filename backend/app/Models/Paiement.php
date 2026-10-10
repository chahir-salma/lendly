<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
    protected $table = 'paiement';

    protected $primaryKey = 'id_paiement';

    public $timestamps = false;

    protected $fillable = [
        'montant',
        'statut',
        'reference_passerelle',
        'date_paiement',
        'id_reservation',
    ];

    protected function casts(): array
    {
        return [
            'date_paiement' => 'datetime',
        ];
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class, 'id_reservation', 'id_reservation');
    }
}
