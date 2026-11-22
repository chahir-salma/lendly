<?php

namespace App\Http\Middleware;

use App\Enums\StatutCompte;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Un compte bloque par l'administration est deconnecte a sa prochaine
 * requete (meme si sa session etait deja ouverte).
 */
class CompteActif
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->statut_compte === StatutCompte::Bloque) {
            Auth::guard('web')->logout();
            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            return response()->json(['message' => 'Votre compte a été bloqué. Contactez-nous pour en savoir plus.'], 403);
        }

        return $next($request);
    }
}
