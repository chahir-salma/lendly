<?php

namespace Tests\Feature\Admin;

use App\Enums\RoleAdmin;
use App\Enums\StatutReservation;
use App\Filament\Widgets\ApercuWidget;
use App\Filament\Widgets\ReservationsDuMoisWidget;
use App\Models\Utilisateur;
use App\Services\Admin\StatistiquesService;
use Livewire\Livewire;

class TableauDeBordTest extends AdminTestCase
{
    public function test_le_tableau_de_bord_s_affiche(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin')->assertOk();
    }

    public function test_l_apercu_affiche_les_chiffres(): void
    {
        Utilisateur::factory()->count(3)->create();
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(ApercuWidget::class)
            ->assertSee('Utilisateurs')
            ->assertSee('+3 sur les 7 derniers jours')
            ->assertSee('Vérifications en attente');
    }

    public function test_les_reservations_du_mois(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));

        Livewire::test(ReservationsDuMoisWidget::class)->assertSee('Réservations du mois')->assertSee('Acceptées');
    }

    public function test_les_reservations_du_mois_listent_tous_les_statuts(): void
    {
        $chiffres = app(StatistiquesService::class)->reservationsDuMois();

        $this->assertCount(count(StatutReservation::cases()), $chiffres);
        $this->assertSame(0, array_sum($chiffres));
    }
}
