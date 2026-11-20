<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Photo extends Model
{
    protected $table = 'photo';

    protected $primaryKey = 'id_photo';

    public $timestamps = false;

    protected $fillable = [
        'chemin',
        'chemin_miniature',
        'chemin_moyenne',
        'ordre',
        'est_principale',
        'id_annonce',
    ];

    protected function casts(): array
    {
        return [
            'est_principale' => 'boolean',
        ];
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class, 'id_annonce', 'id_annonce');
    }
}
