<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Badge extends Model
{
    protected $table = 'badge';

    protected $primaryKey = 'id_badge';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'description',
        'icone',
        'regle',
    ];

    public function utilisateurs(): BelongsToMany
    {
        return $this->belongsToMany(
            Utilisateur::class,
            'utilisateur_badge',
            'id_badge',
            'id_utilisateur',
        )->withPivot('date_obtention');
    }
}
