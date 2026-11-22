<?php

namespace App\Providers\Filament;

use Filament\Auth\MultiFactor\App\AppAuthentication;
use Filament\FontProviders\LocalFontProvider;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->brandName('Lendly · Administration')
            // Charte Lendly : logo (marine sur fond clair, blanc en mode
            // sombre), favicon, polices de la marque hebergees dans le projet.
            ->brandLogo(fn () => view('filament.logo'))
            ->brandLogoHeight('2rem')
            ->favicon(asset('favicon.svg'))
            ->font('Plus Jakarta Sans', url: asset('css/lendly-polices.css'), provider: LocalFontProvider::class)
            ->renderHook(PanelsRenderHook::HEAD_END, fn (): string => '<link rel="stylesheet" href="'.e(asset('css/lendly-admin.css')).'">')
            // Comptes separes des utilisateurs du site (table administrateur).
            ->authGuard('admin')
            ->login()
            // Double authentification obligatoire pour tous les administrateurs,
            // avec des codes de secours.
            ->multiFactorAuthentication([
                AppAuthentication::make()->recoverable()->brandName('Lendly'),
            ], isRequired: true)
            // Couleurs de statut alignees sur celles du site (pastilles).
            ->colors([
                // Palette marine definie a la main : Filament peint ses boutons
                // avec la nuance 600, qui doit etre le marine de la marque
                // (texte blanc, contraste 11.5:1). En mode sombre, liens et
                // icones utilisent la nuance 400.
                'primary' => [
                    50 => '#eef3f9',
                    100 => '#dbe5f1',
                    200 => '#bccde3',
                    300 => '#9db8da',
                    400 => '#7ea4d4',
                    500 => '#2a4f7d',
                    600 => '#1e3a5f',
                    700 => '#172e4c',
                    800 => '#12243b',
                    900 => '#0d1a2b',
                    950 => '#08111d',
                ],
                'gray' => Color::Slate,
                'success' => Color::hex('#176B47'),
                'warning' => Color::hex('#B7791F'),
                'info' => Color::hex('#1F6A99'),
                'danger' => Color::hex('#B3261E'),
            ])
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([
                AccountWidget::class,
            ])
            // Pages du back-office groupees dans cet ordre.
            ->navigationGroups(['Membres', 'Contenus', 'Administration'])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
