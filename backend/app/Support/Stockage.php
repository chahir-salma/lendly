<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

/**
 * Point d'acces unique aux fichiers publics (photos d'annonces et de
 * profil). Le disque est choisi par PHOTOS_DISK : "public" (disque local,
 * developpement) ou "r2" (Cloudflare R2, production).
 */
class Stockage
{
    public static function nomDisquePhotos(): string
    {
        return config('filesystems.photos_disk', 'public');
    }

    public static function photos(): Filesystem
    {
        return Storage::disk(self::nomDisquePhotos());
    }

    public static function url(?string $chemin): ?string
    {
        return $chemin ? self::photos()->url($chemin) : null;
    }
}
