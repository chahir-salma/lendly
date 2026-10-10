<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Table de jonction a cle composee (id_utilisateur, id_badge). Eloquent ne
 * gere pas nativement les cles composees : ce modele minimal suffit pour
 * les lectures, les ecritures passeront par Utilisateur::badges() plus tard.
 */
class UtilisateurBadge extends Model
{
    protected $table = 'utilisateur_badge';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'id_utilisateur',
        'id_badge',
        'date_obtention',
    ];

    protected function casts(): array
    {
        return [
            'date_obtention' => 'datetime',
        ];
    }
}
