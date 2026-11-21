<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Visuels des donnees de demonstration (seeder uniquement) : un fond aux
 * couleurs Lendly avec l'icone de la categorie (le nom est deja affiche
 * sur la carte d'annonce). Genere localement, sans
 * telechargement : le seeder fonctionne hors connexion. Les vraies photos
 * viennent des annonces publiees par les utilisateurs.
 */
class PhotosDemo
{
    /** Traces des icones Lucide (colonne categorie.icone), en 24 x 24. */
    private const ICONES = [
        'wrench' => '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
        'sparkles' => '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
        'sprout' => '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
        'party-popper' => '<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>',
        'tent' => '<path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/>',
        'box' => '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    ];

    /** Cree le visuel SVG de la categorie et renvoie son chemin stocke. */
    public static function visuelCategorie(string $nomCategorie, ?string $icone): string
    {
        $trace = self::ICONES[$icone ?? ''] ?? self::ICONES['box'];
        $nom = htmlspecialchars($nomCategorie, ENT_XML1);
        $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <radialGradient id="halo" cx="85%" cy="10%" r="75%">
      <stop offset="0" stop-color="#F26A3D" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#1E3A5F" stop-opacity="0"/>
    </radialGradient>
    <pattern id="points" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="#FFFFFF" fill-opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="#1E3A5F"/>
  <rect width="800" height="600" fill="url(#points)"/>
  <rect width="800" height="600" fill="url(#halo)"/>
  <title>{$nom}</title>
  <circle cx="400" cy="300" r="150" fill="#FFFFFF" fill-opacity="0.08"/>
  <g transform="translate(304 204) scale(8)" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    {$trace}
  </g>
</svg>
SVG;
        $chemin = 'photos-annonces/demo-'.Str::uuid().'.svg';
        Stockage::photos()->put($chemin, $svg);

        return $chemin;
    }
}
