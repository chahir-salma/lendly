<?php

namespace App\Models;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use App\Enums\TypeCompte;
use Illuminate\Auth\Passwords\CanResetPassword;
use Illuminate\Contracts\Auth\CanResetPassword as CanResetPasswordContract;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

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
        'type_compte',
        'id_secteur',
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
            'type_compte' => TypeCompte::class,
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

    public function annonces(): HasMany
    {
        return $this->hasMany(Annonce::class, 'id_proprietaire', 'id_utilisateur');
    }

    /** Avis recus par l'utilisateur (regle de gestion 15). */
    /** Reservations demandees en tant qu'emprunteur. */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'id_emprunteur', 'id_utilisateur');
    }

    public function avisRecus(): HasMany
    {
        return $this->hasMany(Avis::class, 'id_destinataire', 'id_utilisateur');
    }

    /**
     * Secteur d'activite, renseigne uniquement pour un compte professionnel.
     */
    public function secteur(): BelongsTo
    {
        return $this->belongsTo(SecteurActivite::class, 'id_secteur', 'id_secteur');
    }
}
