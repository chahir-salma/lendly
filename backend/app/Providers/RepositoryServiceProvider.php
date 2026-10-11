<?php

namespace App\Providers;

use App\Repositories\CategorieRepository;
use App\Repositories\Contracts\CategorieRepositoryInterface;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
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
    }
}
