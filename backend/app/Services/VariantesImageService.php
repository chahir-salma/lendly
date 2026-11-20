<?php

namespace App\Services;

use App\Support\Stockage;
use GdImage;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Genere la miniature et la version moyenne d'une photo d'annonce
 * (MLD : "miniature et version moyenne generees"), en JPEG.
 *
 * Necessite l'extension PHP GD. Si elle est absente ou si l'image est
 * illisible, aucune variante n'est creee et l'original reste utilise :
 * l'envoi de la photo n'echoue jamais pour cette raison.
 */
class VariantesImageService
{
    /** Largeur maximale (px) de chaque variante. */
    public const LARGEURS = [
        'miniature' => 480,
        'moyenne' => 1200,
    ];

    private const QUALITE_JPEG = 82;

    /**
     * @return array{chemin_miniature?: string, chemin_moyenne?: string}
     */
    public function generer(string $chemin): array
    {
        if (! extension_loaded('gd')) {
            Log::warning('Extension GD absente : variantes non generees.', ['chemin' => $chemin]);

            return [];
        }

        try {
            $source = imagecreatefromstring(Stockage::photos()->get($chemin));

            if (! $source instanceof GdImage) {
                return [];
            }

            $chemins = [];

            foreach (self::LARGEURS as $nom => $largeurMax) {
                $cheminVariante = preg_replace('/\.[^.\/]+$/', '', $chemin)."_{$nom}.jpg";
                Stockage::photos()->put($cheminVariante, $this->redimensionner($source, $largeurMax));
                $chemins["chemin_{$nom}"] = $cheminVariante;
            }

            imagedestroy($source);

            return $chemins;
        } catch (Throwable $erreur) {
            Log::warning('Generation des variantes impossible.', ['chemin' => $chemin, 'erreur' => $erreur->getMessage()]);

            return [];
        }
    }

    private function redimensionner(GdImage $source, int $largeurMax): string
    {
        $largeur = imagesx($source);
        $hauteur = imagesy($source);
        $ratio = min(1, $largeurMax / $largeur);
        $nouvelleLargeur = (int) round($largeur * $ratio);
        $nouvelleHauteur = (int) round($hauteur * $ratio);

        $variante = imagecreatetruecolor($nouvelleLargeur, $nouvelleHauteur);
        // Fond blanc pour les PNG transparents (le JPEG n'a pas d'alpha).
        imagefill($variante, 0, 0, imagecolorallocate($variante, 255, 255, 255));
        imagecopyresampled($variante, $source, 0, 0, 0, 0, $nouvelleLargeur, $nouvelleHauteur, $largeur, $hauteur);

        ob_start();
        imagejpeg($variante, null, self::QUALITE_JPEG);
        imagedestroy($variante);

        return (string) ob_get_clean();
    }
}
