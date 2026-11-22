<?php

namespace App\Providers;

use App\Repositories\AnnonceRepository;
use App\Repositories\CategorieRepository;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use App\Repositories\Contracts\CategorieRepositoryInterface;
use App\Repositories\Contracts\ConversationRepositoryInterface;
use App\Repositories\Contracts\DisponibiliteRepositoryInterface;
use App\Repositories\Contracts\LitigeRepositoryInterface;
use App\Repositories\Contracts\MessageRepositoryInterface;
use App\Repositories\Contracts\NotificationRepositoryInterface;
use App\Repositories\Contracts\ParametreRepositoryInterface;
use App\Repositories\Contracts\PhotoRepositoryInterface;
use App\Repositories\Contracts\ReservationRepositoryInterface;
use App\Repositories\Contracts\SecteurActiviteRepositoryInterface;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\VerificationKycRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
use App\Repositories\ConversationRepository;
use App\Repositories\DisponibiliteRepository;
use App\Repositories\LitigeRepository;
use App\Repositories\MessageRepository;
use App\Repositories\NotificationRepository;
use App\Repositories\ParametreRepository;
use App\Repositories\PhotoRepository;
use App\Repositories\ReservationRepository;
use App\Repositories\SecteurActiviteRepository;
use App\Repositories\UtilisateurRepository;
use App\Repositories\VerificationKycRepository;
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
        $this->app->bind(DisponibiliteRepositoryInterface::class, DisponibiliteRepository::class);
        $this->app->bind(ReservationRepositoryInterface::class, ReservationRepository::class);
        $this->app->bind(ParametreRepositoryInterface::class, ParametreRepository::class);
        $this->app->bind(NotificationRepositoryInterface::class, NotificationRepository::class);
        $this->app->bind(VerificationKycRepositoryInterface::class, VerificationKycRepository::class);
        $this->app->bind(LitigeRepositoryInterface::class, LitigeRepository::class);
        $this->app->bind(ConversationRepositoryInterface::class, ConversationRepository::class);
        $this->app->bind(MessageRepositoryInterface::class, MessageRepository::class);
    }
}
