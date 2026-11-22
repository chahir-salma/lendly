<?php

namespace Tests\Feature\Admin;

use App\Enums\RoleAdmin;
use App\Models\Administrateur;
use App\Models\Role;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Outils communs aux tests du back-office. */
abstract class AdminTestCase extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Filament::setCurrentPanel(Filament::getPanel('admin'));
    }

    /** Administrateur avec la double authentification deja configuree. */
    protected function administrateur(RoleAdmin $role = RoleAdmin::SuperAdmin, bool $actif = true, bool $doubleAuthentification = true): Administrateur
    {
        $administrateur = Administrateur::create([
            'nom' => 'Admin '.$role->value,
            'email' => fake()->unique()->safeEmail(),
            'mot_de_passe' => 'MotDePasseSolide123',
            'actif' => $actif,
            'id_role' => Role::where('nom', $role->value)->value('id_role'),
        ]);

        if ($doubleAuthentification) {
            $administrateur->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');
        }

        return $administrateur;
    }

    protected function connecter(Administrateur $administrateur): static
    {
        return $this->actingAs($administrateur, 'admin');
    }
}
