<?php

namespace App\Console\Commands;

use App\Services\ReservationService;
use Illuminate\Console\Command;

/**
 * Tache planifiee (toutes les 5 minutes, voir routes/console.php) :
 * expiration des demandes sans reponse, puis statuts en cours / terminee
 * selon les dates.
 */
class ActualiserReservationsCommand extends Command
{
    protected $signature = 'reservations:actualiser';

    protected $description = 'Expire les demandes sans reponse et fait avancer les reservations selon leurs dates';

    public function handle(ReservationService $reservationService): int
    {
        $expirees = $reservationService->expirerDemandesSansReponse();
        $dates = $reservationService->actualiserSelonLesDates();

        $this->info("{$expirees} demande(s) expiree(s), {$dates['demarrees']} reservation(s) demarree(s), {$dates['terminees']} terminee(s).");

        return self::SUCCESS;
    }
}
