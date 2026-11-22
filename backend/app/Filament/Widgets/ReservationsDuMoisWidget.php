<?php

namespace App\Filament\Widgets;

use App\Services\Admin\StatistiquesService;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/** Reservations creees depuis le debut du mois, par statut. */
class ReservationsDuMoisWidget extends StatsOverviewWidget
{
    protected static ?int $sort = 2;

    protected ?string $pollingInterval = '60s';

    protected ?string $heading = 'Réservations du mois';

    private const LIBELLES = [
        'en_attente' => 'En attente',
        'acceptee' => 'Acceptées',
        'en_cours' => 'En cours',
        'terminee' => 'Terminées',
        'refusee' => 'Refusées',
        'expiree' => 'Expirées',
        'annulee' => 'Annulées',
    ];

    public static function canView(): bool
    {
        return ApercuWidget::canView();
    }

    protected function getColumns(): int
    {
        return 4;
    }

    protected function getStats(): array
    {
        $parStatut = app(StatistiquesService::class)->reservationsDuMois();

        return [
            Stat::make('Total', array_sum($parStatut))->description('Créées depuis le 1er '.now()->translatedFormat('F')),
            ...collect(self::LIBELLES)->map(fn (string $libelle, string $statut) => Stat::make($libelle, $parStatut[$statut] ?? 0))->values()->all(),
        ];
    }
}
