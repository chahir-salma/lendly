<?php

namespace App\Models;

use App\Enums\StatutAnnonce;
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
