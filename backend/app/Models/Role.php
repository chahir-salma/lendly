<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    protected $table = 'role';

    protected $primaryKey = 'id_role';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'description',
    ];

    public function administrateurs(): HasMany
    {
        return $this->hasMany(Administrateur::class, 'id_role', 'id_role');
    }
}
