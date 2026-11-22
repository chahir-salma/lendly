<?php

namespace Tests\Feature\Messagerie;

use App\Enums\StatutAnnonce;
use App\Enums\TypeNotification;
use App\Events\MessageEnvoye;
use App\Events\MessagesLus;
use App\Events\NotificationCreee;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Utilisateur;
use App\Services\MessagerieService;
use App\Services\NotificationService;
use Illuminate\Broadcasting\BroadcastManager;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class TempsReelTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $proprietaire;

    private Utilisateur $membre;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        $this->proprietaire = Utilisateur::factory()->verifie()->create();
        $this->membre = Utilisateur::factory()->verifie()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    /**
     * Les tests utilisent le diffuseur "null" : on bascule sur Reverb (cles
     * factices) et on reenregistre les canaux sur ce diffuseur.
     */
    private function activerReverb(): void
    {
        config([
            'broadcasting.default' => 'reverb',
            'broadcasting.connections.reverb.key' => 'cle',
            'broadcasting.connections.reverb.secret' => 'secret',
            'broadcasting.connections.reverb.app_id' => '1',
        ]);
        app(BroadcastManager::class)->forgetDrivers();
        require base_path('routes/channels.php');
    }

    /** @return string[] */
    private function canaux(array $canaux): array
    {
        return array_map(fn (PrivateChannel $canal) => $canal->name, $canaux);
    }

    public function test_un_message_est_diffuse_aux_deux_participants(): void
    {
        Event::fake([MessageEnvoye::class]);

        $this->actingAs($this->membre)
            ->postJson("/api/v1/annonces/{$this->annonce->id_annonce}/conversations", ['contenu' => 'Bonjour'])
            ->assertCreated();

        Event::assertDispatched(MessageEnvoye::class, function (MessageEnvoye $evenement) {
            $this->assertEqualsCanonicalizing(
                ["private-utilisateur.{$this->membre->id_utilisateur}", "private-utilisateur.{$this->proprietaire->id_utilisateur}"],
                $this->canaux($evenement->broadcastOn()),
            );

            return $evenement->broadcastAs() === 'message.envoye'
                && $evenement->broadcastWith()['contenu'] === 'Bonjour'
                && $evenement->broadcastWith()['date_envoi'] !== null;
        });
    }

    public function test_la_lecture_est_diffusee(): void
    {
        Event::fake([MessagesLus::class]);
        $message = app(MessagerieService::class)->demarrer($this->membre, $this->annonce, 'Bonjour');

        $this->actingAs($this->proprietaire)
            ->postJson("/api/v1/conversations/{$message->id_conversation}/lire")
            ->assertOk();

        Event::assertDispatched(MessagesLus::class, fn (MessagesLus $evenement) => $evenement->idLecteur === $this->proprietaire->id_utilisateur);
    }

    public function test_une_notification_est_diffusee_a_son_destinataire(): void
    {
        Event::fake([NotificationCreee::class]);

        app(NotificationService::class)->notifier($this->membre->id_utilisateur, TypeNotification::ReservationAcceptee, 'Titre', 'Contenu');

        Event::assertDispatched(NotificationCreee::class, fn (NotificationCreee $evenement) => $evenement->broadcastOn()->name === "private-utilisateur.{$this->membre->id_utilisateur}");
    }

    public function test_canal_prive_reserve_a_son_utilisateur(): void
    {
        $this->activerReverb();

        $this->actingAs($this->membre)
            ->postJson('/api/broadcasting/auth', ['socket_id' => '1234.5678', 'channel_name' => "private-utilisateur.{$this->membre->id_utilisateur}"])
            ->assertOk();
    }

    public function test_canal_prive_d_un_autre_refuse(): void
    {
        $this->activerReverb();

        $this->actingAs($this->membre)
            ->postJson('/api/broadcasting/auth', ['socket_id' => '1234.5678', 'channel_name' => "private-utilisateur.{$this->proprietaire->id_utilisateur}"])
            ->assertForbidden();
    }
}
