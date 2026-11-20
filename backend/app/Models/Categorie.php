<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Categorie extends Model
{
    protected $table = 'categorie';

    protected $primaryKey = 'id_categorie';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'slug',
        'description',
        'icone',
    ];

    public function annonces(): HasMany
    {
        return $this->hasMany(Annonce::class, 'id_categorie', 'id_categorie');
    }
}
