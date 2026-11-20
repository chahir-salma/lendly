<?php

namespace App\Providers;

use App\Repositories\AnnonceRepository;
use App\Repositories\CategorieRepository;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use App\Repositories\Contracts\CategorieRepositoryInterface;
use App\Repositories\Contracts\PhotoRepositoryInterface;
use App\Repositories\Contracts\SecteurActiviteRepositoryInterface;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
use App\Repositories\PhotoRepository;
use App\Repositories\SecteurActiviteRepository;
use App\Repositories\UtilisateurRepository;
use App\Repositories\WalletRepository;
use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(UtilisateurRepositoryInterface::class, UtilisateurRepository::class);
        $this->app->bind(WalletRepositoryInterface::class, WalletRepository::class);
        $this->app->bind(CategorieRepositoryInterface::class, CategorieRepository::class);
        $this->app->bind(AnnonceRepositoryInterface::class, AnnonceRepository::class);
        $this->app->bind(PhotoRepositoryInterface::class, PhotoRepository::class);
        $this->app->bind(SecteurActiviteRepositoryInterface::class, SecteurActiviteRepository::class);
    }
}
