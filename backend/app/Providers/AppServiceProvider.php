<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('login', function ($request) {
            return Limit::perMinute(5)->by($request->ip());
        });

        RateLimiter::for('register', function ($request) {
            return Limit::perMinute(5)->by($request->ip());
        });

        // Formulaire de contact public : limite le spam.
        RateLimiter::for('contact', function ($request) {
            return Limit::perMinute(3)->by($request->ip());
        });

        // Messagerie : limite l'envoi en rafale (spam).
        RateLimiter::for('messages', function ($request) {
            return Limit::perMinute(20)->by($request->user()?->id_utilisateur ?: $request->ip());
        });

        // L'application est API-only : le lien envoye par e-mail doit pointer
        // vers la page de reinitialisation du frontend, pas vers une route web.
        ResetPassword::createUrlUsing(function ($notifiable, string $token) {
            $email = urlencode($notifiable->getEmailForPasswordReset());

            return rtrim(config('app.frontend_url'), '/')."/reinitialiser-mot-de-passe?token={$token}&email={$email}";
        });
    }
}
