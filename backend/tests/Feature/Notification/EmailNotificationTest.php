<?php

namespace Tests\Feature\Notification;

use App\Enums\StatutAnnonce;
use App\Enums\TypeNotification;
use App\Mail\NotificationMail;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Disponibilite;
use App\Models\Utilisateur;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EmailNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
    }

    public function test_une_demande_de_reservation_envoie_un_e_mail_au_proprietaire(): void
    {
        $proprietaire = Utilisateur::factory()->verifie()->create(['prenom' => 'Karim']);
        $emprunteur = Utilisateur::factory()->verifie()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
        Disponibilite::create([
            'date_debut' => today()->addDay()->toDateString(),
            'date_fin' => today()->addDays(10)->toDateString(),
            'id_annonce' => $annonce->id_annonce,
        ]);

        $this->actingAs($emprunteur)->postJson("/api/v1/annonces/{$annonce->id_annonce}/reservations", [
            'date_debut' => today()->addDays(2)->toDateString(),
            'date_fin' => today()->addDays(3)->toDateString(),
        ])->assertCreated();

        Mail::assertQueued(NotificationMail::class, function (NotificationMail $mail) use ($proprietaire) {
            return $mail->hasTo($proprietaire->email)
                && $mail->notification->type === TypeNotification::ReservationDemandee
                && $mail->prenom === 'Karim';
        });
        Mail::assertQueuedCount(1);
    }

    public function test_tous_les_types_partent_par_e_mail_sauf_les_messages(): void
    {
        $utilisateur = Utilisateur::factory()->create();
        $service = app(NotificationService::class);

        foreach (TypeNotification::cases() as $type) {
            $service->notifier($utilisateur->id_utilisateur, $type, 'Titre', 'Contenu');
        }

        Mail::assertQueuedCount(count(TypeNotification::cases()) - 1);
        Mail::assertNotQueued(NotificationMail::class, fn (NotificationMail $mail) => $mail->notification->type === TypeNotification::NouveauMessage);
    }

    public function test_contenu_de_l_e_mail(): void
    {
        config(['app.frontend_url' => 'https://lendly.example']);
        $utilisateur = Utilisateur::factory()->create(['prenom' => 'Sara']);
        $notification = app(NotificationService::class)->notifier(
            $utilisateur->id_utilisateur,
            TypeNotification::ReservationAcceptee,
            'Demande acceptée',
            'Votre demande pour « Perceuse » a été acceptée.',
            '/mes-reservations',
        );

        $mail = new NotificationMail($notification, 'Sara');

        $mail->assertHasSubject('Demande acceptée · Lendly');
        $mail->assertSeeInHtml('Bonjour Sara');
        $mail->assertSeeInHtml('https://lendly.example/mes-reservations', false);
        $mail->assertSeeInText('Votre demande pour « Perceuse » a été acceptée.');
    }
}
