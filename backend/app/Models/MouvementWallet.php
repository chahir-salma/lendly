<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MouvementWallet extends Model
{
    protected $table = 'mouvement_wallet';

    protected $primaryKey = 'id_mouvement';

    public $timestamps = false;

    protected $fillable = [
        'type',
        'montant',
        'libelle',
        'solde_apres',
        'id_wallet',
        'id_reservation',
    ];

    protected function casts(): array
    {
        return [
            'date_mouvement' => 'datetime',
        ];
    }

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'id_wallet', 'id_wallet');
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class, 'id_reservation', 'id_reservation');
    }
}
