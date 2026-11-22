<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Parametre metier modifiable depuis le back-office (ex. taux_commission). */
class Parametre extends Model
{
    protected $table = 'parametre';

    protected $primaryKey = 'id_parametre';

    public $timestamps = false;

    protected $fillable = [
        'cle',
        'valeur',
        'description',
    ];
}
