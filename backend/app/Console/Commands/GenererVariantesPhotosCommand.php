<?php

namespace App\Console\Commands;

use App\Models\Photo;
use App\Services\VariantesImageService;
use Illuminate\Console\Command;

/**
 * Genere les variantes manquantes (photos envoyees avant leur mise en
 * place, ou sans l'extension GD).
 */
class GenererVariantesPhotosCommand extends Command
{
    protected $signature = 'photos:generer-variantes';

    protected $description = 'Genere la miniature et la version moyenne des photos qui n\'en ont pas';

    public function handle(VariantesImageService $variantesImageService): int
    {
        if (! extension_loaded('gd')) {
            $this->error('L\'extension PHP GD est requise (activez extension=gd dans php.ini).');

            return self::FAILURE;
        }

        $photos = Photo::whereNull('chemin_miniature')->get();
        $generees = 0;

        foreach ($photos as $photo) {
            $chemins = $variantesImageService->generer($photo->chemin);

            if ($chemins !== []) {
                $photo->update($chemins);
                $generees++;
            }
        }

        $this->info("{$generees} photo(s) traitee(s) sur {$photos->count()}.");

        return self::SUCCESS;
    }
}
