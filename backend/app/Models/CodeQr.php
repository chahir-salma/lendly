<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CodeQr extends Model
{
    protected $table = 'code_qr';

    protected $primaryKey = 'id_qr';

    public $timestamps = false;

    protected $fillable = [
        'code',
        'statut',
        'date_association',
        'id_annonce',
        'id_admin',
    ];

    protected function casts(): array
    {
        return [
            'date_generation' => 'datetime',
            'date_association' => 'datetime',
        ];
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class, 'id_annonce', 'id_annonce');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Administrateur::class, 'id_admin', 'id_admin');
    }
}
