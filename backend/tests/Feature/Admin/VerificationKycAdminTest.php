<?php

namespace Tests\Feature\Admin;

use App\Enums\ActionJournal;
use App\Enums\PieceKyc;
use App\Enums\RoleAdmin;
use App\Enums\StatutKyc;
use App\Filament\Resources\VerificationsKyc\Pages\ViewVerificationKyc;
use App\Mail\NotificationMail;
use App\Models\Utilisateur;
use App\Models\VerificationKyc;
use App\Services\Admin\VerificationKycAdminService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;
use Livewire\Livewire;

class VerificationKycAdminTest extends AdminTestCase
{
    private Utilisateur $utilisateur;

    private VerificationKyc $dossier;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
        Storage::fake('kyc');
        $this->utilisateur = Utilisateur::factory()->create(['statut_kyc' => StatutKyc::EnAttente]);
        $chemins = [];
        foreach ([PieceKyc::CinRecto, PieceKyc::CinVerso, PieceKyc::Selfie] as $piece) {
            $chemins[$piece->colonne()] = Storage::disk('kyc')->putFile('dossiers', UploadedFile::fake()->create("{$piece->value}.jpg", 20, 'image/jpeg'));
        }
        $this->dossier = VerificationKyc::create($chemins + [
            'statut' => StatutKyc::EnAttente,
            'id_utilisateur' => $this->utilisateur->id_utilisateur,
        ]);
    }

    public function test_un_moderateur_voit_les_dossiers(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->get('/admin/verifications')->assertOk();
        $this->get("/admin/verifications/{$this->dossier->id_kyc}")->assertOk();
    }

    public function test_le_support_ne_voit_pas_les_dossiers(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin/verifications')->assertForbidden();
    }

    public function test_valider_un_dossier(): void
    {
        $admin = $this->administrateur(RoleAdmin::Moderateur);
        $this->connecter($admin);

        Livewire::test(ViewVerificationKyc::class, ['record' => $this->dossier->id_kyc])
            ->callAction('valider')
            ->assertHasNoActionErrors();

        $this->assertSame(StatutKyc::Verifie, $this->utilisateur->refresh()->statut_kyc);
        $this->dossier->refresh();
        $this->assertSame(StatutKyc::Verifie, $this->dossier->statut);
        $this->assertSame($admin->id_admin, $this->dossier->id_admin);
        $this->assertNotNull($this->dossier->date_decision);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->utilisateur->id_utilisateur, 'type' => 'identite_validee']);
        Mail::assertQueued(NotificationMail::class, fn (NotificationMail $mail) => $mail->hasTo($this->utilisateur->email));
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::KycValide->value, 'cible_id' => $this->dossier->id_kyc]);
    }

    public function test_demander_des_complements(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(ViewVerificationKyc::class, ['record' => $this->dossier->id_kyc])
            ->callAction('demanderComplements', data: ['motif' => 'Selfie flou.', 'pieces' => ['selfie']])
            ->assertHasNoActionErrors();

        $this->assertSame(StatutKyc::ACompleter, $this->utilisateur->refresh()->statut_kyc);
        $this->dossier->refresh();
        $this->assertSame(['selfie'], $this->dossier->pieces_a_completer);
        $this->assertSame('Selfie flou.', $this->dossier->motif_a_completer);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->utilisateur->id_utilisateur, 'type' => 'dossier_a_completer']);
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::KycACompleter->value]);
        Mail::assertQueued(NotificationMail::class, fn (NotificationMail $mail) => str_contains($mail->notification->contenu, 'Selfie flou.'));
    }

    public function test_motif_et_pieces_obligatoires(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(ViewVerificationKyc::class, ['record' => $this->dossier->id_kyc])
            ->callAction('demanderComplements', data: ['motif' => '', 'pieces' => []])
            ->assertHasActionErrors(['motif' => 'required', 'pieces' => 'required']);

        $this->assertSame(StatutKyc::EnAttente, $this->dossier->refresh()->statut);
    }

    public function test_un_dossier_deja_traite_ne_se_decide_pas_deux_fois(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $service = app(VerificationKycAdminService::class);
        $service->valider($this->dossier);

        $this->expectException(ValidationException::class);
        $service->demanderComplements($this->dossier, 'Trop tard', ['selfie']);
    }

    public function test_un_moderateur_consulte_une_piece_et_c_est_journalise(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $url = app(VerificationKycAdminService::class)->urlPiece($this->dossier, PieceKyc::Selfie);

        $this->get($url)->assertOk()->assertHeader('Cache-Control', 'no-store, private');

        $this->assertDatabaseHas('journal_admin', [
            'action' => ActionJournal::KycPieceConsultee->value,
            'cible_id' => $this->dossier->id_kyc,
        ]);
    }

    public function test_une_url_non_signee_est_refusee(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->get("/admin/pieces-kyc/{$this->dossier->id_kyc}/selfie")->assertForbidden();
        $this->assertDatabaseCount('journal_admin', 0);
    }

    public function test_une_url_expiree_est_refusee(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $url = app(VerificationKycAdminService::class)->urlPiece($this->dossier, PieceKyc::Selfie);

        $this->travel(VerificationKycAdminService::DUREE_URL_MINUTES + 1)->minutes();

        $this->get($url)->assertForbidden();
    }

    public function test_une_url_signee_sans_administrateur_est_refusee(): void
    {
        $url = URL::temporarySignedRoute('admin.kyc.piece', now()->addMinutes(5), ['dossier' => $this->dossier->id_kyc, 'piece' => 'selfie']);

        $this->get($url)->assertForbidden();
        $this->actingAs($this->utilisateur)->get($url)->assertForbidden();
    }

    public function test_le_support_ne_consulte_pas_les_pieces(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));
        $url = URL::temporarySignedRoute('admin.kyc.piece', now()->addMinutes(5), ['dossier' => $this->dossier->id_kyc, 'piece' => 'selfie']);

        $this->get($url)->assertForbidden();
    }

    public function test_l_api_ne_renvoie_jamais_de_chemin_ni_d_url(): void
    {
        $reponse = $this->actingAs($this->utilisateur)->getJson('/api/v1/verification')->assertOk();

        $this->assertStringNotContainsString('dossiers/', $reponse->getContent());
        $this->assertStringNotContainsString('pieces-kyc', $reponse->getContent());
    }
}
