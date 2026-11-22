<?php

namespace App\Services\Admin;

use App\Enums\StatutAnnonce;
use App\Enums\StatutKyc;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Models\VerificationKyc;

/** Chiffres du tableau de bord du back-office. */
class StatistiquesService
{
    /**
     * @return array{utilisateurs: int, nouveaux_7_jours: int, kyc_en_attente: int, annonces_en_moderation: int, annonces_publiees: int}
     */
    public function apercu(): array
    {
        return [
            'utilisateurs' => Utilisateur::count(),
            'nouveaux_7_jours' => Utilisateur::where('date_inscription', '>=', now()->subDays(7))->count(),
            'kyc_en_attente' => VerificationKyc::where('statut', StatutKyc::EnAttente->value)->count(),
            'annonces_en_moderation' => Annonce::where('statut', StatutAnnonce::EnModeration->value)->count(),
            'annonces_publiees' => Annonce::where('statut', StatutAnnonce::Publiee->value)->count(),
        ];
    }

    /**
     * Reservations creees ce mois-ci, par statut (tous les statuts, 0 compris).
     *
     * @return array<string, int>
     */
    public function reservationsDuMois(): array
    {
        $parStatut = Reservation::query()
            ->where('date_creation', '>=', now()->startOfMonth())
            ->selectRaw('statut, count(*) as nombre')
            ->groupBy('statut')
            ->pluck('nombre', 'statut');

        return collect(StatutReservation::cases())
            ->mapWithKeys(fn (StatutReservation $statut) => [$statut->value => (int) ($parStatut[$statut->value] ?? 0)])
            ->all();
    }
}
