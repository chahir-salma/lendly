<?php

namespace App\Models;

use App\Enums\TypeNotification;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notification extends Model
{
    protected $table = 'notification';

    protected $primaryKey = 'id_notification';

    public $timestamps = false;

    protected $fillable = [
        'type',
        'titre',
        'contenu',
        'lien',
        'lue',
        'id_utilisateur',
    ];

    protected function casts(): array
    {
        return [
            'type' => TypeNotification::class,
            'lue' => 'boolean',
            'date_creation' => 'datetime',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_utilisateur', 'id_utilisateur');
    }
}
