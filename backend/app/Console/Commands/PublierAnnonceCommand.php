<?php

namespace App\Console\Commands;

use App\Enums\StatutAnnonce;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use Illuminate\Console\Command;

/**
 * Commande temporaire : en attendant le back-office de moderation
 * (etape 7), elle permet de publier une annonce manuellement en dev/test.
 */
class PublierAnnonceCommand extends Command
{
    protected $signature = 'annonce:publier {id : Identifiant de l\'annonce}';

    protected $description = 'Passe une annonce au statut publiee';

    public function __construct(private readonly AnnonceRepositoryInterface $annonceRepository)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $annonce = $this->annonceRepository->findById((int) $this->argument('id'));

        if (! $annonce) {
            $this->error('Annonce introuvable.');

            return self::FAILURE;
        }

        $this->annonceRepository->update($annonce, ['statut' => StatutAnnonce::Publiee]);

        $this->info("Annonce #{$annonce->id_annonce} publiee.");

        return self::SUCCESS;
    }
}
