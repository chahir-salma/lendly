<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SecteurActivite extends Model
{
    protected $table = 'secteur_activite';

    protected $primaryKey = 'id_secteur';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'slug',
    ];

    public function utilisateurs(): HasMany
    {
        return $this->hasMany(Utilisateur::class, 'id_secteur', 'id_secteur');
    }
}
