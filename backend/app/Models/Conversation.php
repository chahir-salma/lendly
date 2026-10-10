<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Conversation extends Model
{
    protected $table = 'conversation';

    protected $primaryKey = 'id_conversation';

    public $timestamps = false;

    protected $fillable = [
        'id_initiateur',
        'id_annonce',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'datetime',
        ];
    }

    public function initiateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_initiateur', 'id_utilisateur');
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class, 'id_annonce', 'id_annonce');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'id_conversation', 'id_conversation');
    }
}
