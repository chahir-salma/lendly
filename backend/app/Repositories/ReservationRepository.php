<?php

namespace App\Repositories;

use App\Enums\StatutReservation;
use App\Models\Reservation;
use App\Repositories\Contracts\ReservationRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class ReservationRepository implements ReservationRepositoryInterface
{
    public function create(array $donnees): Reservation
    {
        return Reservation::create($donnees)->refresh();
    }

    public function update(Reservation $reservation, array $donnees): Reservation
    {
        $reservation->update($donnees);

        return $reservation;
    }

    public function verrouiller(Reservation $reservation): Reservation
    {
        return Reservation::query()->lockForUpdate()->findOrFail($reservation->id_reservation);
    }

    public function enAttenteChevauchant(int $idAnnonce, string $dateDebut, string $dateFin, int $idExclu): Collection
    {
        return Reservation::query()
            ->where('id_annonce', $idAnnonce)
            ->where('statut', StatutReservation::EnAttente->value)
            ->where('id_reservation', '!=', $idExclu)
            ->whereDate('date_debut', '<=', $dateFin)
            ->whereDate('date_fin', '>=', $dateDebut)
            ->get();
    }

    public function enAttenteSurAnnonces(?int $idAnnonce = null, ?int $idProprietaire = null): Collection
    {
        return Reservation::query()
            ->where('statut', StatutReservation::EnAttente->value)
            ->when($idAnnonce, fn ($requete) => $requete->where('id_annonce', $idAnnonce))
            ->when($idProprietaire, fn ($requete) => $requete->whereHas('annonce', fn ($annonce) => $annonce->where('id_proprietaire', $idProprietaire)))
            ->with('annonce')
            ->lockForUpdate()
            ->get();
    }

    public function enAttenteDeLEmprunteur(int $idEmprunteur): Collection
    {
        return Reservation::query()
            ->where('statut', StatutReservation::EnAttente->value)
            ->where('id_emprunteur', $idEmprunteur)
            ->with('annonce')
            ->lockForUpdate()
            ->get();
    }

    public function enAttenteEchues(\DateTimeInterface $maintenant): Collection
    {
        return Reservation::query()
            ->where('statut', StatutReservation::EnAttente->value)
            ->where('date_limite_reponse', '<=', $maintenant)
            ->with('annonce')
            ->get();
    }

    public function basculerStatut(StatutReservation $de, StatutReservation $vers, string $colonneDate, string $operateur, string $date): int
    {
        return Reservation::query()
            ->where('statut', $de->value)
            ->whereDate($colonneDate, $operateur, $date)
            ->update(['statut' => $vers->value]);
    }

    public function compterPourProprietaire(int $idProprietaire, array $statuts): int
    {
        return Reservation::query()
            ->whereIn('statut', $this->valeurs($statuts))
            ->whereHas('annonce', fn ($annonce) => $annonce->where('id_proprietaire', $idProprietaire))
            ->count();
    }

    public function parProprietaire(int $idProprietaire): Collection
    {
        return Reservation::query()
            ->whereHas('annonce', fn ($annonce) => $annonce->where('id_proprietaire', $idProprietaire))
            ->with(['annonce.photos', 'emprunteur'])
            ->withExists('litiges')
            ->orderByDesc('date_creation')
            ->orderByDesc('id_reservation')
            ->get();
    }

    public function existeSurPeriode(int $idAnnonce, string $dateDebut, string $dateFin, array $statuts): bool
    {
        // Deux periodes [a, b] et [c, d] se chevauchent si a <= d et c <= b.
        return Reservation::query()
            ->where('id_annonce', $idAnnonce)
            ->whereIn('statut', $this->valeurs($statuts))
            ->whereDate('date_debut', '<=', $dateFin)
            ->whereDate('date_fin', '>=', $dateDebut)
            ->exists();
    }

    public function existeEnAttente(int $idEmprunteur, int $idAnnonce): bool
    {
        return Reservation::query()
            ->where('id_emprunteur', $idEmprunteur)
            ->where('id_annonce', $idAnnonce)
            ->where('statut', StatutReservation::EnAttente->value)
            ->exists();
    }

    public function periodesAvenir(int $idAnnonce, array $statuts): Collection
    {
        return Reservation::query()
            ->where('id_annonce', $idAnnonce)
            ->whereIn('statut', $this->valeurs($statuts))
            ->whereDate('date_fin', '>=', today())
            ->orderBy('date_debut')
            ->get(['date_debut', 'date_fin']);
    }

    public function parEmprunteur(int $idEmprunteur): Collection
    {
        return Reservation::query()
            ->where('id_emprunteur', $idEmprunteur)
            ->with(['annonce.photos', 'annonce.proprietaire'])
            ->withExists('litiges')
            ->orderByDesc('date_creation')
            ->orderByDesc('id_reservation')
            ->get();
    }

    /**
     * @param  StatutReservation[]  $statuts
     * @return string[]
     */
    private function valeurs(array $statuts): array
    {
        return array_map(fn (StatutReservation $statut) => $statut->value, $statuts);
    }
}
