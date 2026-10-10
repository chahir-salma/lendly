<?php

namespace App\Models;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use Illuminate\Contracts\Auth\CanResetPassword as CanResetPasswordContract;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Auth\Passwords\CanResetPassword;

class Utilisateur extends Authenticatable implements CanResetPasswordContract
{
    use CanResetPassword;
    use HasFactory;
    use Notifiable;

    protected $table = 'utilisateur';

    protected $primaryKey = 'id_utilisateur';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'mot_de_passe',
        'photo_profil',
        'ville',
        'statut_compte',
        'statut_kyc',
    ];

    protected $hidden = [
        'mot_de_passe',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'statut_compte' => StatutCompte::class,
            'statut_kyc' => StatutKyc::class,
            'date_inscription' => 'datetime',
        ];
    }

    /**
     * Le guard Sanctum/Auth compare le mot de passe fourni à cette colonne.
     */
    public function getAuthPassword(): string
    {
        return $this->mot_de_passe;
    }

    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    public function wallet(): HasOne
    {
        return $this->hasOne(Wallet::class, 'id_utilisateur', 'id_utilisateur');
    }
}
