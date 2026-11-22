<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    protected $table = 'message';

    protected $primaryKey = 'id_message';

    public $timestamps = false;

    protected $fillable = [
        'contenu',
        'date_envoi',
        'lu_le',
        'est_systeme',
        'id_conversation',
        'id_expediteur',
    ];

    protected function casts(): array
    {
        return [
            'date_envoi' => 'datetime',
            'lu_le' => 'datetime',
            'est_systeme' => 'boolean',
        ];
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class, 'id_conversation', 'id_conversation');
    }

    public function expediteur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_expediteur', 'id_utilisateur');
    }
}
