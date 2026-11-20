<?php

namespace App\Services;

use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfilService
{
    public function __construct(
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly TypeCompteService $typeCompteService,
    ) {}

    public function getProfile(Utilisateur $utilisateur): Utilisateur
    {
        return $utilisateur;
    }

    /**
     * @param  array<string, mixed>  $donnees
     */
    public function updateProfile(Utilisateur $utilisateur, array $donnees): Utilisateur
    {
        return $this->utilisateurRepository->update(
            $utilisateur,
            $this->typeCompteService->normaliser($donnees, $utilisateur),
        );
    }

    /**
     * @param  array<string, mixed>  $donnees  mot_de_passe_actuel, mot_de_passe
     *
     * @throws ValidationException si l'ancien mot de passe est incorrect
     */
    public function changePassword(Utilisateur $utilisateur, array $donnees): void
    {
        if (! Hash::check($donnees['mot_de_passe_actuel'], $utilisateur->mot_de_passe)) {
            throw ValidationException::withMessages([
                'mot_de_passe_actuel' => ['Le mot de passe actuel est incorrect.'],
            ]);
        }

        $this->utilisateurRepository->update($utilisateur, [
            'mot_de_passe' => Hash::make($donnees['mot_de_passe']),
        ]);
    }

    public function uploadPhoto(Utilisateur $utilisateur, UploadedFile $photo): Utilisateur
    {
        $ancienChemin = $utilisateur->photo_profil;

        $chemin = $photo->store('photos-profil', 'public');

        $utilisateur = $this->utilisateurRepository->update($utilisateur, [
            'photo_profil' => $chemin,
        ]);

        if ($ancienChemin) {
            Storage::disk('public')->delete($ancienChemin);
        }

        return $utilisateur;
    }
}
