<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Wallet extends Model
{
    protected $table = 'wallet';

    protected $primaryKey = 'id_wallet';

    public $timestamps = false;

    protected $fillable = [
        'solde',
        'date_maj',
        'id_utilisateur',
    ];

    protected function casts(): array
    {
        return [
            'solde' => 'decimal:2',
            'date_maj' => 'datetime',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_utilisateur', 'id_utilisateur');
    }
}
