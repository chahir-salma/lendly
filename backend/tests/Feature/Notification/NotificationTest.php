<?php

namespace Tests\Feature\Notification;

use App\Enums\TypeNotification;
use App\Models\Notification;
use App\Models\Utilisateur;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $utilisateur;

    protected function setUp(): void
    {
        parent::setUp();

        $this->utilisateur = Utilisateur::factory()->create();
    }

    private function notifier(Utilisateur $utilisateur, string $titre = 'Titre'): Notification
    {
        return app(NotificationService::class)->notifier(
            $utilisateur->id_utilisateur,
            TypeNotification::ReservationAcceptee,
            $titre,
            'Contenu',
            '/mes-reservations',
        );
    }

    public function test_un_visiteur_n_a_pas_acces(): void
    {
        $this->getJson('/api/v1/notifications')->assertUnauthorized();
    }

    public function test_liste_de_mes_notifications_avec_le_nombre_de_non_lues(): void
    {
        $this->notifier($this->utilisateur, 'Ancienne')->update(['lue' => true]);
        $this->notifier($this->utilisateur, 'Recente');
        $this->notifier(Utilisateur::factory()->create(), 'Pas a moi');

        $this->actingAs($this->utilisateur)->getJson('/api/v1/notifications')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.titre', 'Recente')
            ->assertJsonPath('data.0.type', 'reservation_acceptee')
            ->assertJsonPath('data.0.lien', '/mes-reservations')
            ->assertJsonPath('data.0.lue', false)
            ->assertJsonPath('non_lues', 1);
    }

    public function test_nombre_de_non_lues(): void
    {
        $this->notifier($this->utilisateur);
        $this->notifier($this->utilisateur);

        $this->actingAs($this->utilisateur)->getJson('/api/v1/notifications/non-lues')
            ->assertOk()
            ->assertExactJson(['non_lues' => 2]);
    }

    public function test_marquer_une_notification_comme_lue(): void
    {
        $notification = $this->notifier($this->utilisateur);

        $this->actingAs($this->utilisateur)
            ->postJson("/api/v1/notifications/{$notification->id_notification}/lue")
            ->assertOk()
            ->assertJsonPath('data.lue', true);

        $this->assertTrue($notification->refresh()->lue);
    }

    public function test_impossible_de_marquer_la_notification_d_un_autre(): void
    {
        $notification = $this->notifier(Utilisateur::factory()->create());

        $this->actingAs($this->utilisateur)
            ->postJson("/api/v1/notifications/{$notification->id_notification}/lue")
            ->assertForbidden();

        $this->assertFalse($notification->refresh()->lue);
    }

    public function test_tout_marquer_comme_lu_ne_touche_que_mes_notifications(): void
    {
        $this->notifier($this->utilisateur);
        $this->notifier($this->utilisateur);
        $autre = $this->notifier(Utilisateur::factory()->create());

        $this->actingAs($this->utilisateur)->postJson('/api/v1/notifications/tout-lire')
            ->assertOk()
            ->assertJsonPath('non_lues', 0);

        $this->assertSame(0, Notification::where('id_utilisateur', $this->utilisateur->id_utilisateur)->where('lue', false)->count());
        $this->assertFalse($autre->refresh()->lue);
    }
}
