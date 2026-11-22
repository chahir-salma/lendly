<?php

namespace App\Filament\Widgets;

use App\Enums\PermissionAdmin;
use App\Filament\Resources\Annonces\AnnonceResource;
use App\Filament\Resources\Utilisateurs\UtilisateurResource;
use App\Filament\Resources\VerificationsKyc\VerificationKycResource;
use App\Models\Administrateur;
use App\Services\Admin\StatistiquesService;
use Filament\Facades\Filament;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/** Chiffres cles : membres, verifications et annonces a traiter. */
class ApercuWidget extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected ?string $pollingInterval = '60s';

    protected ?string $heading = 'Aperçu';

    public static function canView(): bool
    {
        $administrateur = Filament::auth()->user();

        return $administrateur instanceof Administrateur && $administrateur->aLaPermission(PermissionAdmin::TableauDeBord);
    }

    protected function getStats(): array
    {
        $chiffres = app(StatistiquesService::class)->apercu();

        return [
            Stat::make('Utilisateurs', $chiffres['utilisateurs'])
                ->description("+{$chiffres['nouveaux_7_jours']} sur les 7 derniers jours")
                ->icon(Heroicon::OutlinedUsers)
                ->url(UtilisateurResource::canViewAny() ? UtilisateurResource::getUrl() : null),
            Stat::make('Vérifications en attente', $chiffres['kyc_en_attente'])
                ->description('Dossiers d’identité à examiner')
                ->color($chiffres['kyc_en_attente'] > 0 ? 'warning' : 'success')
                ->icon(Heroicon::OutlinedIdentification)
                ->url(VerificationKycResource::canViewAny() ? VerificationKycResource::getUrl() : null),
            Stat::make('Annonces en modération', $chiffres['annonces_en_moderation'])
                ->description('À publier ou refuser')
                ->color($chiffres['annonces_en_moderation'] > 0 ? 'warning' : 'success')
                ->icon(Heroicon::OutlinedMegaphone)
                ->url(AnnonceResource::canViewAny() ? AnnonceResource::getUrl() : null),
            Stat::make('Annonces publiées', $chiffres['annonces_publiees'])
                ->description('En ligne sur le site')
                ->icon(Heroicon::OutlinedCheckCircle),
        ];
    }
}
