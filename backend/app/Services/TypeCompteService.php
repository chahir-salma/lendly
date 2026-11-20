<?php

namespace App\Services;

use App\Enums\TypeCompte;
use App\Models\Utilisateur;
use Illuminate\Validation\ValidationException;

/**
 * Regle de gestion 3 : un professionnel a un et un seul secteur
 * d'activite, un particulier n'en a pas.
 */
class TypeCompteService
{
    /**
     * Complete les donnees d'inscription ou de mise a jour du profil pour
     * respecter la regle (secteur retire pour un particulier, exige pour un
     * professionnel).
     *
     * @param  array<string, mixed>  $donnees
     * @return array<string, mixed>
     *
     * @throws ValidationException si un professionnel n'a pas de secteur
     */
    public function normaliser(array $donnees, ?Utilisateur $actuel = null): array
    {
        if (! array_key_exists('type_compte', $donnees) && ! array_key_exists('id_secteur', $donnees)) {
            return $donnees;
        }

        $typeCompte = isset($donnees['type_compte'])
            ? TypeCompte::from($donnees['type_compte'])
            : ($actuel?->type_compte ?? TypeCompte::Particulier);

        if ($typeCompte === TypeCompte::Particulier) {
            $donnees['id_secteur'] = null;
        } else {
            $secteur = array_key_exists('id_secteur', $donnees) ? $donnees['id_secteur'] : $actuel?->id_secteur;

            if (empty($secteur)) {
                throw ValidationException::withMessages([
                    'id_secteur' => ['Le secteur d\'activite est obligatoire pour un compte professionnel.'],
                ]);
            }

            $donnees['id_secteur'] = $secteur;
        }

        $donnees['type_compte'] = $typeCompte;

        return $donnees;
    }
}
