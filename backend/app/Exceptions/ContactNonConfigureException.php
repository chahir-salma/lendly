<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * L'adresse CONTACT_EMAIL n'est pas renseignee : le message ne peut pas
 * etre transmis.
 */
class ContactNonConfigureException extends RuntimeException
{
    public function render(): JsonResponse
    {
        return response()->json([
            'message' => "Le formulaire de contact n'est pas encore disponible. Ecrivez-nous sur WhatsApp en attendant.",
        ], 503);
    }
}
