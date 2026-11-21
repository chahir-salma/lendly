<?php

namespace Tests\Feature\Verification;

use App\Enums\StatutKyc;
use App\Enums\TypeCompte;
use App\Models\SecteurActivite;
use App\Models\Utilisateur;
use App\Models\VerificationKyc;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class VerificationIdentiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('kyc');
        Storage::fake('public');
    }

    /** @return array<string, UploadedFile> */
    private function piecesParticulier(): array
    {
        return [
            'cin_recto' => UploadedFile::fake()->create('recto.jpg', 300, 'image/jpeg'),
            'cin_verso' => UploadedFile::fake()->create('verso.png', 300, 'image/png'),
            'selfie' => UploadedFile::fake()->create('selfie.jpg', 300, 'image/jpeg'),
        ];
    }

    public function test_un_particulier_depose_son_dossier_et_passe_en_attente(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $response = $this->actingAs($utilisateur)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json']);

        $response->assertCreated()->assertJsonPath('data.statut_kyc', 'en_attente');
        $this->assertSame(StatutKyc::EnAttente, $utilisateur->refresh()->statut_kyc);

        $dossier = VerificationKyc::where('id_utilisateur', $utilisateur->id_utilisateur)->firstOrFail();
        $this->assertSame(StatutKyc::EnAttente, $dossier->statut);
        Storage::disk('kyc')->assertExists([$dossier->chemin_cin_recto, $dossier->chemin_cin_verso, $dossier->chemin_selfie]);
    }

    public function test_les_fichiers_restent_prives(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $response = $this->actingAs($utilisateur)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json']);
        $dossier = VerificationKyc::firstOrFail();

        // Rien sur le disque public, aucun chemin ni URL dans les reponses.
        $this->assertEmpty(Storage::disk('public')->allFiles());
        $this->assertStringNotContainsString($dossier->chemin_selfie, $response->getContent());
        $this->assertStringNotContainsString('kyc/', $this->actingAs($utilisateur)->getJson('/api/v1/verification')->getContent());
        $this->assertStringNotContainsString('kyc/', $this->actingAs($utilisateur)->getJson('/api/v1/profil')->getContent());
    }

    public function test_formats_et_taille_sont_controles(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->actingAs($utilisateur)->post('/api/v1/verification', [
            'cin_recto' => UploadedFile::fake()->create('recto.pdf', 300, 'application/pdf'),
            'cin_verso' => UploadedFile::fake()->create('verso.jpg', 6000, 'image/jpeg'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cin_recto', 'cin_verso', 'selfie']);

        $this->assertSame(StatutKyc::NonVerifie, $utilisateur->refresh()->statut_kyc);
    }

    public function test_un_professionnel_doit_fournir_son_justificatif(): void
    {
        $secteur = SecteurActivite::create(['nom' => 'BTP', 'slug' => 'btp']);
        $professionnel = Utilisateur::factory()->create(['type_compte' => TypeCompte::Professionnel, 'id_secteur' => $secteur->id_secteur]);

        $this->actingAs($professionnel)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json'])
            ->assertJsonValidationErrors('justificatif_activite');

        $this->actingAs($professionnel)->post('/api/v1/verification', [
            ...$this->piecesParticulier(),
            'justificatif_activite' => UploadedFile::fake()->create('ice.pdf', 400, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertCreated();

        Storage::disk('kyc')->assertExists(VerificationKyc::firstOrFail()->chemin_justificatif_activite);
    }

    public function test_un_particulier_ne_peut_pas_envoyer_de_justificatif(): void
    {
        $this->actingAs(Utilisateur::factory()->create())->post('/api/v1/verification', [
            ...$this->piecesParticulier(),
            'justificatif_activite' => UploadedFile::fake()->create('ice.pdf', 400, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertJsonValidationErrors('justificatif_activite');
    }

    public function test_pas_de_nouveau_depot_si_le_dossier_est_en_attente(): void
    {
        $utilisateur = Utilisateur::factory()->create(['statut_kyc' => StatutKyc::EnAttente]);

        $this->actingAs($utilisateur)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json'])
            ->assertJsonValidationErrors('dossier');
        $this->assertDatabaseCount('verification_kyc', 0);
    }

    public function test_pas_de_nouveau_depot_si_l_identite_est_verifiee(): void
    {
        $utilisateur = Utilisateur::factory()->verifie()->create();

        $this->actingAs($utilisateur)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json'])
            ->assertJsonValidationErrors('dossier');
        $this->assertDatabaseCount('verification_kyc', 0);
    }

    public function test_dossier_a_completer_seules_les_pieces_demandees_sont_a_renvoyer(): void
    {
        $utilisateur = Utilisateur::factory()->create(['statut_kyc' => StatutKyc::ACompleter]);
        $ancien = VerificationKyc::create([
            'chemin_cin_recto' => 'kyc/ancien/recto.jpg',
            'chemin_cin_verso' => 'kyc/ancien/verso.jpg',
            'chemin_selfie' => 'kyc/ancien/selfie.jpg',
            'statut' => StatutKyc::ACompleter,
            'motif_a_completer' => 'Selfie flou',
            'pieces_a_completer' => ['selfie'],
            'id_utilisateur' => $utilisateur->id_utilisateur,
        ]);

        $this->actingAs($utilisateur)->getJson('/api/v1/verification')
            ->assertOk()
            ->assertJsonPath('data.pieces_a_deposer', ['selfie'])
            ->assertJsonPath('data.dernier_dossier.motif_a_completer', 'Selfie flou');

        // Renvoyer une piece non demandee est refuse.
        $this->actingAs($utilisateur)->post('/api/v1/verification', $this->piecesParticulier(), ['Accept' => 'application/json'])
            ->assertJsonValidationErrors(['cin_recto', 'cin_verso']);

        $this->actingAs($utilisateur)->post('/api/v1/verification', [
            'selfie' => UploadedFile::fake()->create('selfie.jpg', 300, 'image/jpeg'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $nouveau = VerificationKyc::where('id_kyc', '!=', $ancien->id_kyc)->firstOrFail();
        $this->assertSame('kyc/ancien/recto.jpg', $nouveau->chemin_cin_recto);
        $this->assertNotSame('kyc/ancien/selfie.jpg', $nouveau->chemin_selfie);
        $this->assertSame(StatutKyc::EnAttente, $utilisateur->refresh()->statut_kyc);
    }

    public function test_la_verification_exige_d_etre_connecte(): void
    {
        $this->getJson('/api/v1/verification')->assertUnauthorized();
    }
}
