<?php

namespace App\Models;

use App\Enums\StatutAnnonce;
use App\Enums\StatutCompte;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Annonce extends Model
{
    protected $table = 'annonce';

    protected $primaryKey = 'id_annonce';

    public $timestamps = false;

    protected $fillable = [
        'titre',
        'description',
        'prix_par_jour',
        'ville',
        'quartier',
        'adresse',
        'latitude',
        'longitude',
        'statut',
        'motif_refus',
        'date_modification',
        'id_proprietaire',
        'id_categorie',
    ];

    protected function casts(): array
    {
        return [
            'statut' => StatutAnnonce::class,
            'prix_par_jour' => 'decimal:2',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'date_creation' => 'datetime',
            'date_modification' => 'datetime',
        ];
    }

    /**
     * Visible sur le site : publiee et proprietaire non bloque (les annonces
     * d'un compte bloque sont masquees, sans changer leur statut, et
     * reapparaissent au deblocage).
     */
    public function estVisible(): bool
    {
        return $this->statut === StatutAnnonce::Publiee
            && $this->proprietaire?->statut_compte !== StatutCompte::Bloque;
    }

    /** Requete : annonces visibles sur le site (voir estVisible). */
    public function scopeVisibles(Builder $requete): Builder
    {
        return $requete
            ->where('annonce.statut', StatutAnnonce::Publiee->value)
            ->whereHas('proprietaire', fn (Builder $proprietaire) => $proprietaire->where('statut_compte', '!=', StatutCompte::Bloque->value));
    }

    public function proprietaire(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_proprietaire', 'id_utilisateur');
    }

    public function categorie(): BelongsTo
    {
        return $this->belongsTo(Categorie::class, 'id_categorie', 'id_categorie');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(Photo::class, 'id_annonce', 'id_annonce');
    }

    public function disponibilites(): HasMany
    {
        return $this->hasMany(Disponibilite::class, 'id_annonce', 'id_annonce');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'id_annonce', 'id_annonce');
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class, 'id_annonce', 'id_annonce');
    }

    public function codeQr(): HasOne
    {
        return $this->hasOne(CodeQr::class, 'id_annonce', 'id_annonce');
    }
}
