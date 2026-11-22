<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Etape 4 : expiration des demandes sans reponse (24 h) et statuts en
// cours / terminee selon les dates. En production : cron "schedule:run"
// chaque minute.
Schedule::command('reservations:actualiser')->everyFiveMinutes()->withoutOverlapping();
