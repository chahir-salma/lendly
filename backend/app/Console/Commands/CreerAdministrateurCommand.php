<?php

namespace App\Console\Commands;

use App\Enums\RoleAdmin;
use App\Models\Administrateur;
use App\Models\Role;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

/**
 * Cree un compte administrateur (le premier super-administrateur, en
 * particulier). Le mot de passe est saisi au clavier : il n'apparait ni
 * dans l'historique du terminal ni dans le depot.
 */
class CreerAdministrateurCommand extends Command
{
    protected $signature = 'admin:creer
        {email : E-mail de connexion}
        {--nom= : Nom affiche}
        {--role=super_admin : super_admin, moderateur ou support}';

    protected $description = 'Cree un compte administrateur du back-office';

    public function handle(): int
    {
        $email = (string) $this->argument('email');
        $role = RoleAdmin::tryFrom((string) $this->option('role'));

        if (! $role) {
            $this->error('Rôle inconnu : super_admin, moderateur ou support.');

            return self::FAILURE;
        }

        if (Administrateur::where('email', $email)->exists()) {
            $this->error('Un administrateur existe déjà avec cet e-mail.');

            return self::FAILURE;
        }

        $nom = (string) ($this->option('nom') ?: $this->ask('Nom affiché'));
        $motDePasse = (string) $this->secret('Mot de passe (12 caractères minimum)');

        $validation = Validator::make(
            ['email' => $email, 'nom' => $nom, 'mot_de_passe' => $motDePasse, 'confirmation' => $this->secret('Confirmez le mot de passe')],
            ['email' => ['required', 'email'], 'nom' => ['required', 'max:255'], 'mot_de_passe' => ['required', 'min:12', 'same:confirmation']],
        );

        if ($validation->fails()) {
            foreach ($validation->errors()->all() as $erreur) {
                $this->error($erreur);
            }

            return self::FAILURE;
        }

        Administrateur::create([
            'nom' => $nom,
            'email' => $email,
            'mot_de_passe' => $motDePasse,
            'actif' => true,
            'id_role' => Role::where('nom', $role->value)->value('id_role'),
        ]);

        $this->info("Administrateur {$email} créé ({$role->libelle()}). À la première connexion sur /admin, il configurera la double authentification.");

        return self::SUCCESS;
    }
}
