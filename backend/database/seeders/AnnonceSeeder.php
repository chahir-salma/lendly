<?php

namespace Database\Seeders;

use App\Enums\StatutAnnonce;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Photo;
use App\Models\Utilisateur;
use App\Models\Wallet;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Donnees de demonstration : des proprietaires fictifs et des annonces
 * deja publiees (statut publiee direct) pour pouvoir tester la recherche
 * sans passer par la commande artisan annonce:publier a chaque fois.
 * Chaque annonce recoit une photo telechargee depuis le web (Picsum Photos),
 * avec une graine (mot-cle + id) qui fige la photo choisie pour que deux
 * executions du seeder donnent le meme resultat.
 */
class AnnonceSeeder extends Seeder
{
    public function run(): void
    {
        $proprietaires = Utilisateur::factory()->count(6)->verifie()->create();

        foreach ($proprietaires as $proprietaire) {
            Wallet::firstOrCreate(['id_utilisateur' => $proprietaire->id_utilisateur], ['solde' => 0]);
        }

        $villes = [
            ['nom' => 'Casablanca', 'latitude' => 33.5731, 'longitude' => -7.5898],
            ['nom' => 'Rabat', 'latitude' => 34.0209, 'longitude' => -6.8416],
            ['nom' => 'Marrakech', 'latitude' => 31.6295, 'longitude' => -7.9811],
            ['nom' => 'Fes', 'latitude' => 34.0331, 'longitude' => -5.0003],
            ['nom' => 'Tanger', 'latitude' => 35.7595, 'longitude' => -5.8340],
            ['nom' => 'Agadir', 'latitude' => 30.4278, 'longitude' => -9.5981],
        ];

        $annoncesParCategorie = [
            'outillage' => [
                ['titre' => 'Perceuse-visseuse Bosch', 'description' => 'Perceuse sans fil 18V avec deux batteries et mallette de transport.', 'type_offre' => 'location', 'prix' => 20, 'mot_cle' => 'power-drill'],
                ['titre' => 'Betonniere electrique', 'description' => 'Betonniere 140L, ideale pour les petits travaux de maconnerie.', 'type_offre' => 'location', 'prix' => 50, 'mot_cle' => 'cement-mixer'],
                ['titre' => 'Echelle telescopique', 'description' => 'Echelle aluminium 3,8m, pliable et compacte.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'ladder'],
            ],
            'beaute' => [
                ['titre' => 'Fer a lisser vapeur', 'description' => 'Lisseur vapeur professionnel, plaques ceramique.', 'type_offre' => 'location', 'prix' => 15, 'mot_cle' => 'hair-straightener'],
                ['titre' => 'Lampe UV manucure', 'description' => 'Lampe LED/UV pour vernis semi-permanent.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'nail-lamp'],
            ],
            'jardinage' => [
                ['titre' => 'Tondeuse a gazon', 'description' => 'Tondeuse thermique, coupe 46 cm, bac de ramassage.', 'type_offre' => 'location', 'prix' => 40, 'mot_cle' => 'lawn-mower'],
                ['titre' => 'Taille-haie electrique', 'description' => 'Taille-haie 600W, lame de 55 cm.', 'type_offre' => 'location', 'prix' => 25, 'mot_cle' => 'hedge-trimmer'],
                ['titre' => 'Brouette', 'description' => 'Brouette 100L, roue gonflable.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'wheelbarrow'],
            ],
            'fete' => [
                ['titre' => 'Materiel de sonorisation', 'description' => 'Enceintes et micro pour un petit evenement.', 'type_offre' => 'location', 'prix' => 90, 'mot_cle' => 'pa-speakers'],
                ['titre' => 'Table pliante et chaises', 'description' => 'Lot de 6 chaises et une table, ideal reception.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'folding-table'],
                ['titre' => 'Projecteur video portable', 'description' => 'Videoprojecteur HD avec enceinte integree.', 'type_offre' => 'location', 'prix' => 60, 'mot_cle' => 'projector'],
                ['titre' => 'Enceinte Bluetooth JBL', 'description' => 'Pretee pour vos soirees, autonomie 12h.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'bluetooth-speaker'],
                ['titre' => 'Robe de ceremonie', 'description' => 'Robe longue, taille 38, portee une seule fois.', 'type_offre' => 'location', 'prix' => 80, 'mot_cle' => 'evening-dress'],
                ['titre' => 'Costume homme', 'description' => 'Costume trois pieces, taille 50.', 'type_offre' => 'location', 'prix' => 60, 'mot_cle' => 'mens-suit'],
            ],
            'camping' => [
                ['titre' => 'Tente de camping 4 places', 'description' => 'Tente impermeable, montage facile.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'camping-tent'],
                ['titre' => 'Glaciere electrique', 'description' => 'Glaciere 12V/230V, 25 litres.', 'type_offre' => 'location', 'prix' => 15, 'mot_cle' => 'cooler-box'],
                ['titre' => 'Rechaud a gaz', 'description' => 'Rechaud deux feux avec cartouche.', 'type_offre' => 'pret', 'prix' => 0, 'mot_cle' => 'camping-stove'],
            ],
            'autre' => [
                ['titre' => 'Appareil photo Canon EOS', 'description' => 'Reflex avec objectif 18-55mm, parfait pour un evenement.', 'type_offre' => 'location', 'prix' => 100, 'mot_cle' => 'dslr-camera'],
                ['titre' => 'Velo tout terrain', 'description' => 'VTT taille M, freins a disque, bien entretenu.', 'type_offre' => 'location', 'prix' => 30, 'mot_cle' => 'mountain-bike'],
                ['titre' => 'Poussette double', 'description' => 'Poussette compacte et pliable, pour jumeaux ou rapproches.', 'type_offre' => 'location', 'prix' => 35, 'mot_cle' => 'double-stroller'],
                ['titre' => 'Machine a coudre Singer', 'description' => 'Machine a coudre mecanique, ideale pour debuter.', 'type_offre' => 'location', 'prix' => 15, 'mot_cle' => 'sewing-machine'],
                ['titre' => 'Remorque utilitaire', 'description' => 'Remorque freinee 750kg, attelage standard.', 'type_offre' => 'location', 'prix' => 70, 'mot_cle' => 'utility-trailer'],
            ],
        ];

        foreach ($annoncesParCategorie as $slug => $annonces) {
            $categorie = Categorie::where('slug', $slug)->first();

            if (! $categorie) {
                continue;
            }

            foreach ($annonces as $annonce) {
                $ville = $villes[array_rand($villes)];

                $annonceCreee = Annonce::create([
                    'titre' => $annonce['titre'],
                    'description' => $annonce['description'],
                    'type_offre' => TypeOffre::from($annonce['type_offre']),
                    'prix_par_jour' => $annonce['prix'],
                    'ville' => $ville['nom'],
                    'latitude' => $ville['latitude'],
                    'longitude' => $ville['longitude'],
                    'statut' => StatutAnnonce::Publiee,
                    'id_proprietaire' => $proprietaires->random()->id_utilisateur,
                    'id_categorie' => $categorie->id_categorie,
                ]);

                $chemin = $this->telechargerPhoto($annonce['mot_cle'], $annonceCreee->id_annonce);

                if ($chemin !== null) {
                    Photo::create([
                        'chemin' => $chemin,
                        'ordre' => 0,
                        'est_principale' => true,
                        'id_annonce' => $annonceCreee->id_annonce,
                    ]);
                }
            }
        }
    }

    /**
     * Telecharge une photo libre de droits depuis Picsum Photos et la stocke
     * sur le disque public, comme le ferait un upload utilisateur normal.
     * La graine (mot-cle + id) fige la photo choisie pour que deux
     * executions du seeder donnent le meme resultat. Retourne null si le
     * telechargement echoue (pas de connexion, service indisponible...)
     * sans casser le reste du seeder.
     */
    private function telechargerPhoto(string $motCle, int $idAnnonce): ?string
    {
        try {
            $graine = "{$motCle}-{$idAnnonce}";
            // verify=false : l'extension curl de PHP n'a pas de bundle CA configure sur
            // ce poste Windows. On se contente ici de recuperer une image publique sans
            // donnees sensibles, donc on desactive la verification TLS pour cet appel.
            $reponse = Http::withOptions(['verify' => false])->timeout(10)
                ->get("https://picsum.photos/seed/{$graine}/800/600");

            if (! $reponse->successful()) {
                return null;
            }

            $nomFichier = 'photos-annonces/'.Str::uuid().'.jpg';
            Storage::disk('public')->put($nomFichier, $reponse->body());

            return $nomFichier;
        } catch (\Throwable) {
            return null;
        }
    }
}
