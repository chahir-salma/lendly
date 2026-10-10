<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalAdmin extends Model
{
    protected $table = 'journal_admin';

    protected $primaryKey = 'id_journal';

    public $timestamps = false;

    protected $fillable = [
        'action',
        'cible_type',
        'cible_id',
        'details',
        'adresse_ip',
        'id_admin',
    ];

    protected function casts(): array
    {
        return [
            'date_action' => 'datetime',
        ];
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Administrateur::class, 'id_admin', 'id_admin');
    }
}
