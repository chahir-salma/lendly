<?php

namespace Database\Seeders;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Conversation;
use App\Models\Disponibilite;
use App\Models\Message;
use App\Models\Photo;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Models\Wallet;
use App\Support\PhotosDemo;
use Illuminate\Database\Seeder;

/**
 * Donnees de demonstration (developpement uniquement) :
 * - deux comptes de demo verifies, mot de passe Password123 :
 *   proprietaire.demo@lendly.test (possede une partie des annonces) et
 *   emprunteur.demo@lendly.test (a une demande en attente) ;
 * - des proprietaires fictifs et des annonces deja publiees ;
 * - pour chaque annonce, un visuel de categorie et une periode de
 *   disponibilite de la veille a dans 90 jours, pour pouvoir reserver.
 */
class AnnonceSeeder extends Seeder
{
    public function run(): void
    {
        $proprietaireDemo = $this->compteDemo('proprietaire.demo@lendly.test', 'Karim', 'Benali', 'Casablanca');
        $emprunteurDemo = $this->compteDemo('emprunteur.demo@lendly.test', 'Sara', 'Alaoui', 'Rabat');

        $proprietaires = Utilisateur::factory()->count(5)->verifie()->create()->prepend($proprietaireDemo);

        foreach ($proprietaires as $proprietaire) {
            Wallet::firstOrCreate(['id_utilisateur' => $proprietaire->id_utilisateur], ['solde' => 0]);
        }
        Wallet::firstOrCreate(['id_utilisateur' => $emprunteurDemo->id_utilisateur], ['solde' => 0]);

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
                ['titre' => 'Perceuse-visseuse Bosch', 'description' => 'Perceuse sans fil 18V avec deux batteries et mallette de transport.', 'prix' => 20],
                ['titre' => 'Betonniere electrique', 'description' => 'Betonniere 140L, ideale pour les petits travaux de maconnerie.', 'prix' => 50],
                ['titre' => 'Echelle telescopique', 'description' => 'Echelle aluminium 3,8m, pliable et compacte.', 'prix' => 15],
            ],
            'beaute' => [
                ['titre' => 'Fer a lisser vapeur', 'description' => 'Lisseur vapeur professionnel, plaques ceramique.', 'prix' => 15],
                ['titre' => 'Lampe UV manucure', 'description' => 'Lampe LED/UV pour vernis semi-permanent.', 'prix' => 10],
            ],
            'jardinage' => [
                ['titre' => 'Tondeuse a gazon', 'description' => 'Tondeuse thermique, coupe 46 cm, bac de ramassage.', 'prix' => 40],
                ['titre' => 'Taille-haie electrique', 'description' => 'Taille-haie 600W, lame de 55 cm.', 'prix' => 25],
                ['titre' => 'Brouette', 'description' => 'Brouette 100L, roue gonflable.', 'prix' => 10],
            ],
            'fete' => [
                ['titre' => 'Materiel de sonorisation', 'description' => 'Enceintes et micro pour un petit evenement.', 'prix' => 90],
                ['titre' => 'Table pliante et chaises', 'description' => 'Lot de 6 chaises et une table, ideal reception.', 'prix' => 40],
                ['titre' => 'Projecteur video portable', 'description' => 'Videoprojecteur HD avec enceinte integree.', 'prix' => 60],
                ['titre' => 'Enceinte Bluetooth JBL', 'description' => 'Ideale pour vos soirees, autonomie 12h.', 'prix' => 30],
                ['titre' => 'Robe de ceremonie', 'description' => 'Robe longue, taille 38, portee une seule fois.', 'prix' => 80],
                ['titre' => 'Costume homme', 'description' => 'Costume trois pieces, taille 50.', 'prix' => 60],
            ],
            'camping' => [
                ['titre' => 'Tente de camping 4 places', 'description' => 'Tente impermeable, montage facile.', 'prix' => 50],
                ['titre' => 'Glaciere electrique', 'description' => 'Glaciere 12V/230V, 25 litres.', 'prix' => 15],
                ['titre' => 'Rechaud a gaz', 'description' => 'Rechaud deux feux avec cartouche.', 'prix' => 15],
            ],
            'autre' => [
                ['titre' => 'Appareil photo Canon EOS', 'description' => 'Reflex avec objectif 18-55mm, parfait pour un evenement.', 'prix' => 100],
                ['titre' => 'Velo tout terrain', 'description' => 'VTT taille M, freins a disque, bien entretenu.', 'prix' => 30],
                ['titre' => 'Poussette double', 'description' => 'Poussette compacte et pliable, pour jumeaux ou rapproches.', 'prix' => 35],
                ['titre' => 'Machine a coudre Singer', 'description' => 'Machine a coudre mecanique, ideale pour debuter.', 'prix' => 15],
                ['titre' => 'Remorque utilitaire', 'description' => 'Remorque freinee 750kg, attelage standard.', 'prix' => 70],
            ],
        ];

        $rang = 0;
        $annonceDuProprietaireDemo = null;

        foreach ($annoncesParCategorie as $slug => $annonces) {
            $categorie = Categorie::where('slug', $slug)->first();

            if (! $categorie) {
                continue;
            }

            foreach ($annonces as $annonce) {
                $ville = $villes[$rang % count($villes)];
                // Repartition reguliere : le proprietaire de demo recoit une annonce sur six.
                $proprietaire = $proprietaires[$rang % $proprietaires->count()];
                $rang++;

                $annonceCreee = Annonce::create([
                    'titre' => $annonce['titre'],
                    'description' => $annonce['description'],
                    'prix_par_jour' => $annonce['prix'],
                    'ville' => $ville['nom'],
                    'latitude' => $ville['latitude'],
                    'longitude' => $ville['longitude'],
                    'statut' => StatutAnnonce::Publiee,
                    'id_proprietaire' => $proprietaire->id_utilisateur,
                    'id_categorie' => $categorie->id_categorie,
                ]);

                Photo::create([
                    'chemin' => PhotosDemo::visuelCategorie($categorie->nom, $categorie->icone),
                    'ordre' => 0,
                    'est_principale' => true,
                    'id_annonce' => $annonceCreee->id_annonce,
                ]);

                Disponibilite::create([
                    'date_debut' => today()->subDay()->toDateString(),
                    'date_fin' => today()->addDays(90)->toDateString(),
                    'id_annonce' => $annonceCreee->id_annonce,
                ]);

                if ($proprietaire->is($proprietaireDemo)) {
                    $annonceDuProprietaireDemo ??= $annonceCreee;
                }
            }
        }

        // Une demande en attente, pour tester "Demandes recues" et "Mes reservations".
        if ($annonceDuProprietaireDemo) {
            $jours = 3;
            $prixTotal = (float) $annonceDuProprietaireDemo->prix_par_jour * $jours;

            Reservation::create([
                'date_debut' => today()->addDays(7)->toDateString(),
                'date_fin' => today()->addDays(6 + $jours)->toDateString(),
                'nombre_jours' => $jours,
                'prix_total' => $prixTotal,
                // Estimation : le proprietaire demo beneficie de l'offre de lancement.
                'taux_commission' => 0,
                'montant_commission' => 0,
                'statut' => StatutReservation::EnAttente,
                'date_limite_reponse' => now()->addDay(),
                'delai_annulation_heures' => 24,
                'id_emprunteur' => $emprunteurDemo->id_utilisateur,
                'id_annonce' => $annonceDuProprietaireDemo->id_annonce,
            ]);

            // Une conversation, pour tester la messagerie.
            $conversation = Conversation::create([
                'id_annonce' => $annonceDuProprietaireDemo->id_annonce,
                'id_initiateur' => $emprunteurDemo->id_utilisateur,
            ]);
            $echanges = [
                [$emprunteurDemo, 'Bonjour, l’objet est-il fourni avec ses accessoires ?', true],
                [$proprietaireDemo, 'Bonjour ! Oui, tout est inclus, je vous montrerai à la remise.', true],
                [$emprunteurDemo, 'Parfait, je viens de faire la demande de réservation. Merci !', false],
            ];
            foreach ($echanges as [$auteur, $contenu, $lu]) {
                Message::create([
                    'contenu' => $contenu,
                    'est_systeme' => false,
                    'lu_le' => $lu ? now() : null,
                    'id_conversation' => $conversation->id_conversation,
                    'id_expediteur' => $auteur->id_utilisateur,
                ]);
            }
        }
    }

    private function compteDemo(string $email, string $prenom, string $nom, string $ville): Utilisateur
    {
        return Utilisateur::factory()->verifie()->create([
            'email' => $email,
            'prenom' => $prenom,
            'nom' => $nom,
            'ville' => $ville,
        ]);
    }
}
