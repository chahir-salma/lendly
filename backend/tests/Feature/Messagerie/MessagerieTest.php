<?php

namespace Tests\Feature\Messagerie;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Enums\TypeNotification;
use App\Jobs\EnvoyerEmailMessagesNonLus;
use App\Mail\NotificationMail;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Parametre;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Services\MessagerieService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class MessagerieTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $proprietaire;

    private Utilisateur $membre;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        $this->proprietaire = Utilisateur::factory()->verifie()->create(['prenom' => 'Karim']);
        $this->membre = Utilisateur::factory()->verifie()->create(['prenom' => 'Sara']);
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'ville' => 'Casablanca',
            'quartier' => 'Maarif',
            'adresse' => '12 rue des Jasmins',
            'latitude' => 33.5891234,
            'longitude' => -7.6312345,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function contacter(Utilisateur $utilisateur, string $contenu = 'Bonjour, est-elle disponible ?', ?Annonce $annonce = null)
    {
        $annonce ??= $this->annonce;

        return $this->actingAs($utilisateur)->postJson("/api/v1/annonces/{$annonce->id_annonce}/conversations", ['contenu' => $contenu]);
    }

    /**
     * Premier contact cree directement par le service : changer
     * d'utilisateur connecte dans un meme test renvoie 401.
     */
    private function ecrire(string $contenu = 'Bonjour, est-elle disponible ?'): void
    {
        app(MessagerieService::class)->demarrer($this->membre, $this->annonce, $contenu);
    }

    private function conversation(): Conversation
    {
        return Conversation::where('id_annonce', $this->annonce->id_annonce)
            ->where('id_initiateur', $this->membre->id_utilisateur)
            ->firstOrFail();
    }

    public function test_un_membre_verifie_contacte_le_proprietaire(): void
    {
        $this->contacter($this->membre)
            ->assertCreated()
            ->assertJsonPath('data.contenu', 'Bonjour, est-elle disponible ?')
            ->assertJsonPath('data.de_moi', true)
            ->assertJsonPath('data.est_systeme', false);

        $this->assertDatabaseCount('conversation', 1);
    }

    public function test_une_seule_conversation_par_annonce_et_par_membre(): void
    {
        $this->contacter($this->membre)->assertCreated();
        $this->contacter($this->membre, 'Encore moi')->assertCreated();

        $this->assertDatabaseCount('conversation', 1);
        $this->assertDatabaseCount('message', 2);
    }

    public function test_identite_non_verifiee_refusee(): void
    {
        $nonVerifie = Utilisateur::factory()->create();

        $this->contacter($nonVerifie)->assertForbidden();
        $this->assertDatabaseCount('message', 0);
    }

    public function test_on_ne_s_ecrit_pas_a_soi_meme(): void
    {
        $this->contacter($this->proprietaire)->assertForbidden();
    }

    public function test_annonce_non_publiee_introuvable(): void
    {
        $this->annonce->update(['statut' => StatutAnnonce::EnModeration]);

        $this->contacter($this->membre)->assertNotFound();
    }

    public function test_message_vide_ou_trop_long_refuse(): void
    {
        $this->contacter($this->membre, '')->assertJsonValidationErrors('contenu');
        $this->contacter($this->membre, str_repeat('a', 2001))->assertJsonValidationErrors('contenu');
    }

    public function test_le_proprietaire_repond_et_voit_la_conversation(): void
    {
        $this->ecrire();
        $conversation = $this->conversation();

        $this->actingAs($this->proprietaire)->getJson('/api/v1/conversations')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.mon_role', 'proprietaire')
            ->assertJsonPath('data.0.interlocuteur.prenom', 'Sara')
            ->assertJsonPath('data.0.annonce.titre', 'Perceuse')
            ->assertJsonPath('data.0.non_lus', 1)
            ->assertJsonPath('non_lus', 1);

        $this->postJson("/api/v1/conversations/{$conversation->id_conversation}/messages", ['contenu' => 'Oui, elle est libre.'])
            ->assertCreated();

        $this->getJson("/api/v1/conversations/{$conversation->id_conversation}/messages")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            // Du plus recent au plus ancien.
            ->assertJsonPath('data.0.contenu', 'Oui, elle est libre.')
            ->assertJsonPath('data.0.de_moi', true)
            ->assertJsonPath('plus_anciens', false);
    }

    public function test_un_tiers_n_accede_pas_a_la_conversation(): void
    {
        $this->ecrire();
        $conversation = $this->conversation();
        $tiers = Utilisateur::factory()->verifie()->create();

        $this->actingAs($tiers)->getJson("/api/v1/conversations/{$conversation->id_conversation}/messages")->assertNotFound();
        $this->postJson("/api/v1/conversations/{$conversation->id_conversation}/messages", ['contenu' => 'Intrus'])->assertNotFound();
        $this->getJson('/api/v1/conversations')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_marquer_comme_lu(): void
    {
        $this->ecrire();
        $conversation = $this->conversation();

        $this->actingAs($this->proprietaire)->getJson('/api/v1/messages/non-lus')->assertExactJson(['non_lus' => 1]);
        $this->postJson("/api/v1/conversations/{$conversation->id_conversation}/lire")->assertOk()->assertJsonPath('non_lus', 0);

        $this->assertNotNull(Message::firstOrFail()->lu_le);
    }

    public function test_lire_ne_marque_pas_ses_propres_messages(): void
    {
        $this->contacter($this->membre)->assertCreated();
        $conversation = $this->conversation();

        $this->actingAs($this->membre)->postJson("/api/v1/conversations/{$conversation->id_conversation}/lire")->assertOk();

        $this->assertNull(Message::firstOrFail()->lu_le);
    }

    public function test_pagination_par_curseur(): void
    {
        $this->contacter($this->membre)->assertCreated();
        $conversation = $this->conversation();
        foreach (range(1, MessagerieService::PAR_PAGE + 5) as $numero) {
            Message::create(['contenu' => "Message {$numero}", 'id_conversation' => $conversation->id_conversation, 'id_expediteur' => $this->membre->id_utilisateur]);
        }

        $premiere = $this->actingAs($this->membre)->getJson("/api/v1/conversations/{$conversation->id_conversation}/messages")
            ->assertJsonCount(MessagerieService::PAR_PAGE, 'data')
            ->assertJsonPath('plus_anciens', true);
        $plusAncien = $premiere->json('data.'.(MessagerieService::PAR_PAGE - 1).'.id');

        $this->getJson("/api/v1/conversations/{$conversation->id_conversation}/messages?avant={$plusAncien}")
            ->assertJsonCount(6, 'data')
            ->assertJsonPath('plus_anciens', false);
    }

    public function test_conversation_existante_pour_une_annonce(): void
    {
        $this->actingAs($this->membre)->getJson("/api/v1/annonces/{$this->annonce->id_annonce}/conversation")
            ->assertOk()->assertJsonPath('data', null);

        $this->contacter($this->membre)->assertCreated();

        $this->getJson("/api/v1/annonces/{$this->annonce->id_annonce}/conversation")
            ->assertJsonPath('data.id', $this->conversation()->id_conversation);
    }

    public function test_un_seul_e_mail_programme_par_serie_de_messages(): void
    {
        Queue::fake();
        Parametre::where('cle', 'delai_email_message_minutes')->update(['valeur' => '15']);

        $this->contacter($this->membre, 'Un')->assertCreated();
        $this->contacter($this->membre, 'Deux')->assertCreated();

        Queue::assertPushed(EnvoyerEmailMessagesNonLus::class, 1);
        Queue::assertPushed(EnvoyerEmailMessagesNonLus::class, fn ($job) => $job->idDestinataire === $this->proprietaire->id_utilisateur
            && $job->delay !== null
            && abs(now()->addMinutes(15)->diffInSeconds($job->delay)) < 5);
    }

    public function test_e_mail_groupe_si_les_messages_restent_non_lus(): void
    {
        Mail::fake();
        Queue::fake();
        $this->contacter($this->membre, 'Un')->assertCreated();
        $this->contacter($this->membre, 'Deux')->assertCreated();

        (new EnvoyerEmailMessagesNonLus($this->conversation()->id_conversation, $this->proprietaire->id_utilisateur))
            ->handle(app(MessagerieService::class));

        $this->assertDatabaseHas('notification', [
            'id_utilisateur' => $this->proprietaire->id_utilisateur,
            'type' => TypeNotification::NouveauMessage->value,
            'lien' => "/messages/{$this->conversation()->id_conversation}",
        ]);
        Mail::assertQueued(NotificationMail::class, fn (NotificationMail $mail) => $mail->hasTo($this->proprietaire->email)
            && str_contains($mail->notification->contenu, '2 messages'));
    }

    public function test_pas_d_e_mail_si_les_messages_ont_ete_lus(): void
    {
        Mail::fake();
        Queue::fake();
        $this->ecrire();
        $conversation = $this->conversation();
        $this->actingAs($this->proprietaire)->postJson("/api/v1/conversations/{$conversation->id_conversation}/lire");

        (new EnvoyerEmailMessagesNonLus($conversation->id_conversation, $this->proprietaire->id_utilisateur))
            ->handle(app(MessagerieService::class));

        Mail::assertNothingQueued();
        $this->assertDatabaseMissing('notification', ['type' => TypeNotification::NouveauMessage->value]);
    }

    public function test_l_acceptation_envoie_l_adresse_en_message_systeme(): void
    {
        $demande = Reservation::create([
            'date_debut' => today()->addDays(3)->toDateString(),
            'date_fin' => today()->addDays(4)->toDateString(),
            'nombre_jours' => 2,
            'prix_total' => 40,
            'taux_commission' => 0,
            'montant_commission' => 0,
            'statut' => StatutReservation::EnAttente,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => $this->membre->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);

        $this->actingAs($this->proprietaire)->postJson("/api/v1/reservations/{$demande->id_reservation}/accepter")->assertOk();

        $message = Message::firstOrFail();
        $this->assertTrue($message->est_systeme);
        $this->assertSame($this->proprietaire->id_utilisateur, $message->id_expediteur);
        $this->assertStringContainsString('12 rue des Jasmins, Maarif, Casablanca', $message->contenu);
        $this->assertStringContainsString('openstreetmap.org/?mlat=33.5891234', $message->contenu);

        // Non lu pour l'emprunteur, qui le voit dans sa conversation.
        $conversation = $this->conversation();
        $this->assertSame(1, app(MessagerieService::class)->nombreNonLusDans($conversation, $this->membre->id_utilisateur));
    }
}
