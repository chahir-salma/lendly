<?php

namespace Database\Factories;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use App\Enums\TypeCompte;
use App\Models\Utilisateur;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<Utilisateur>
 */
class UtilisateurFactory extends Factory
{
    protected $model = Utilisateur::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nom' => fake()->lastName(),
            'prenom' => fake()->firstName(),
            'email' => fake()->unique()->safeEmail(),
            'telephone' => fake()->phoneNumber(),
            'mot_de_passe' => Hash::make('Password123'),
            'ville' => fake()->city(),
            'type_compte' => TypeCompte::Particulier,
            'statut_compte' => StatutCompte::Actif,
            'statut_kyc' => StatutKyc::NonVerifie,
        ];
    }

    /** Identite verifiee : peut preter et emprunter. */
    public function verifie(): static
    {
        return $this->state(fn (array $attributes) => [
            'statut_kyc' => StatutKyc::Verifie,
        ]);
    }

    public function bloque(): static
    {
        return $this->state(fn (array $attributes) => [
            'statut_compte' => StatutCompte::Bloque,
        ]);
    }
}
