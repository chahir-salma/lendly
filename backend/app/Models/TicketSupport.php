<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TicketSupport extends Model
{
    protected $table = 'ticket_support';

    protected $primaryKey = 'id_ticket';

    public $timestamps = false;

    protected $fillable = [
        'sujet',
        'message',
        'statut',
        'reponse',
        'date_reponse',
        'id_utilisateur',
        'id_admin',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'datetime',
            'date_reponse' => 'datetime',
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
