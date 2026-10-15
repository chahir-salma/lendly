<?php

namespace Database\Seeders;

use App\Enums\StatutAnnonce;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Utilisateur;
use App\Models\Wallet;
use Illuminate\Database\Seeder;

/**
 * Donnees de demonstration : des proprietaires fictifs et des annonces
 * deja publiees (statut publiee direct) pour pouvoir tester la recherche
 * sans passer par la commande artisan annonce:publier a chaque fois.
 */
class AnnonceSeeder extends Seeder
{
    public function run(): void
    {
        $proprietaires = Utilisateur::factory()->count(6)->create();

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
                ['titre' => 'Perceuse-visseuse Bosch', 'description' => 'Perceuse sans fil 18V avec deux batteries et mallette de transport.', 'type_offre' => 'location', 'prix' => 20],
                ['titre' => 'Betonniere electrique', 'description' => 'Betonniere 140L, ideale pour les petits travaux de maconnerie.', 'type_offre' => 'location', 'prix' => 50],
                ['titre' => 'Echelle telescopique', 'description' => 'Echelle aluminium 3,8m, pliable et compacte.', 'type_offre' => 'pret', 'prix' => 0],
            ],
            'electromenager' => [
                ['titre' => 'Machine a coudre Singer', 'description' => 'Machine a coudre mecanique, ideale pour debuter.', 'type_offre' => 'location', 'prix' => 15],
                ['titre' => 'Nettoyeur vapeur', 'description' => 'Nettoyeur vapeur multi-surfaces avec accessoires.', 'type_offre' => 'location', 'prix' => 25],
            ],
            'electronique' => [
                ['titre' => 'Appareil photo Canon EOS', 'description' => 'Reflex avec objectif 18-55mm, parfait pour un evenement.', 'type_offre' => 'location', 'prix' => 100],
                ['titre' => 'Projecteur video portable', 'description' => 'Videoprojecteur HD avec enceinte integree.', 'type_offre' => 'location', 'prix' => 60],
                ['titre' => 'Enceinte Bluetooth JBL', 'description' => 'Pretee pour vos soirees, autonomie 12h.', 'type_offre' => 'pret', 'prix' => 0],
            ],
            'sport-loisirs' => [
                ['titre' => 'Velo tout terrain', 'description' => 'VTT taille M, freins a disque, bien entretenu.', 'type_offre' => 'location', 'prix' => 30],
                ['titre' => 'Tente de camping 4 places', 'description' => 'Tente impermeable, montage facile.', 'type_offre' => 'pret', 'prix' => 0],
                ['titre' => 'Planche de surf', 'description' => 'Planche 6,2 pieds, adaptee aux debutants.', 'type_offre' => 'location', 'prix' => 40],
            ],
            'mode' => [
                ['titre' => 'Robe de ceremonie', 'description' => 'Robe longue, taille 38, portee une seule fois.', 'type_offre' => 'location', 'prix' => 80],
                ['titre' => 'Costume homme', 'description' => 'Costume trois pieces, taille 50.', 'type_offre' => 'location', 'prix' => 60],
            ],
            'puericulture' => [
                ['titre' => 'Poussette double', 'description' => 'Poussette compacte et pliable, pour jumeaux ou rapproches.', 'type_offre' => 'location', 'prix' => 35],
                ['titre' => 'Lit parapluie', 'description' => 'Lit de voyage avec matelas, pret pour un week-end.', 'type_offre' => 'pret', 'prix' => 0],
            ],
            'vehicules' => [
                ['titre' => 'Scooter electrique', 'description' => 'Scooter equivalent 125cc, ideal pour la ville.', 'type_offre' => 'location', 'prix' => 150],
                ['titre' => 'Remorque utilitaire', 'description' => 'Remorque freinee 750kg, attelage standard.', 'type_offre' => 'location', 'prix' => 70],
            ],
            'autre' => [
                ['titre' => 'Materiel de sonorisation', 'description' => 'Enceintes et micro pour un petit evenement.', 'type_offre' => 'location', 'prix' => 90],
                ['titre' => 'Table pliante et chaises', 'description' => 'Lot de 6 chaises et une table, ideal reception.', 'type_offre' => 'pret', 'prix' => 0],
            ],
        ];

        foreach ($annoncesParCategorie as $slug => $annonces) {
            $categorie = Categorie::where('slug', $slug)->first();

            if (! $categorie) {
                continue;
            }

            foreach ($annonces as $annonce) {
                $ville = $villes[array_rand($villes)];

                Annonce::create([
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
            }
        }
    }
}
