<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

/**
 * Stockage PRIVE des pieces d'identite (CIN, selfie, justificatif).
 * Jamais d'URL publique : le disque "kyc" (local, hors du dossier public)
 * en developpement, un bucket R2 prive plus tard (KYC_DISK=r2_kyc).
 * La consultation par l'administration (URL temporaire signee, journal)
 * arrive a l'etape 7.
 */
class StockageKyc
{
    public static function nomDisque(): string
    {
        return config('filesystems.kyc_disk', 'kyc');
    }

    public static function disque(): Filesystem
    {
        return Storage::disk(self::nomDisque());
    }
}
