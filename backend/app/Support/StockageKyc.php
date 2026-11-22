<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

/**
 * Stockage PRIVE des pieces d'identite (CIN, selfie, justificatif).
 * Jamais d'URL publique : le disque "kyc" (local, hors du dossier public)
 * en developpement, un bucket R2 prive plus tard (KYC_DISK=r2_kyc).
 * L'administration y accede par une URL temporaire signee, et chaque
 * consultation est inscrite au journal (VerificationKycAdminService).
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
