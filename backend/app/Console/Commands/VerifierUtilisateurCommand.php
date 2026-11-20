<?php

namespace App\Console\Commands;

use App\Enums\StatutKyc;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use Illuminate\Console\Command;

/**
 * Commande temporaire : en attendant le depot KYC et le back-office de
 * verification (etape 7), elle marque un utilisateur comme verifie en
 * dev/test pour qu'il puisse preter et emprunter.
 */
class VerifierUtilisateurCommand extends Command
{
    protected $signature = 'utilisateur:verifier {email : E-mail de l\'utilisateur}';

    protected $description = 'Passe le statut KYC d\'un utilisateur a verifie (dev uniquement)';

    public function __construct(private readonly UtilisateurRepositoryInterface $utilisateurRepository)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $utilisateur = $this->utilisateurRepository->findByEmail((string) $this->argument('email'));

        if (! $utilisateur) {
            $this->error('Utilisateur introuvable.');

            return self::FAILURE;
        }

        $this->utilisateurRepository->update($utilisateur, ['statut_kyc' => StatutKyc::Verifie]);

        $this->info("Utilisateur {$utilisateur->email} verifie.");

        return self::SUCCESS;
    }
}
