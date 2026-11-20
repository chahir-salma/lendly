<?php

namespace Tests\Feature\Profil;

use App\Models\SecteurActivite;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfilTest extends TestCase
{
    use RefreshDatabase;

    public function test_acces_au_profil_sans_authentification_est_rejete(): void
    {
        $response = $this->getJson('/api/v1/profil');

        $response->assertStatus(401);
    }

    public function test_consultation_du_profil_authentifie(): void
    {
        $utilisateur = Utilisateur::factory()->create(['ville' => 'Rabat']);

        $response = $this->actingAs($utilisateur)->getJson('/api/v1/profil');

        $response->assertOk();
        $response->assertJsonPath('data.ville', 'Rabat');
    }

    public function test_mise_a_jour_du_profil(): void
    {
        $utilisateur = Utilisateur::factory()->create(['ville' => 'Rabat']);

        $response = $this->actingAs($utilisateur)->putJson('/api/v1/profil', [
            'ville' => 'Casablanca',
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.ville', 'Casablanca');
        $this->assertEquals('Casablanca', $utilisateur->refresh()->ville);
    }

    public function test_changement_de_mot_de_passe_avec_mauvais_ancien_mot_de_passe(): void
    {
        $utilisateur = Utilisateur::factory()->create([
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/profil/mot-de-passe', [
            'mot_de_passe_actuel' => 'FauxMotDePasse',
            'mot_de_passe' => 'NouveauPass456',
            'mot_de_passe_confirmation' => 'NouveauPass456',
        ]);

        $response->assertStatus(422);
    }

    public function test_changement_de_mot_de_passe_reussi(): void
    {
        $utilisateur = Utilisateur::factory()->create([
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/profil/mot-de-passe', [
            'mot_de_passe_actuel' => 'Password123',
            'mot_de_passe' => 'NouveauPass456',
            'mot_de_passe_confirmation' => 'NouveauPass456',
        ]);

        $response->assertOk();
        $this->assertTrue(Hash::check('NouveauPass456', $utilisateur->refresh()->mot_de_passe));
    }

    public function test_upload_de_la_photo_de_profil(): void
    {
        Storage::fake('public');

        $utilisateur = Utilisateur::factory()->create();
        $photo = UploadedFile::fake()->create('avatar.jpg', 100, 'image/jpeg');

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/profil/photo', [
            'photo' => $photo,
        ]);

        $response->assertOk();

        $utilisateur->refresh();
        $this->assertNotNull($utilisateur->photo_profil);
        Storage::disk('public')->assertExists($utilisateur->photo_profil);
    }

    public function test_upload_remplace_et_supprime_l_ancienne_photo(): void
    {
        Storage::fake('public');

        $utilisateur = Utilisateur::factory()->create();

        $this->actingAs($utilisateur)->postJson('/api/v1/profil/photo', [
            'photo' => UploadedFile::fake()->create('premiere.jpg', 100, 'image/jpeg'),
        ]);
        $ancienChemin = $utilisateur->refresh()->photo_profil;

        $this->actingAs($utilisateur)->postJson('/api/v1/profil/photo', [
            'photo' => UploadedFile::fake()->create('deuxieme.jpg', 100, 'image/jpeg'),
        ]);

        Storage::disk('public')->assertMissing($ancienChemin);
    }

    public function test_passage_en_compte_professionnel_puis_retour_en_particulier(): void
    {
        $utilisateur = Utilisateur::factory()->create();
        $secteur = SecteurActivite::create(['nom' => 'BTP', 'slug' => 'btp']);

        $this->actingAs($utilisateur)->putJson('/api/v1/profil', [
            'type_compte' => 'professionnel',
            'id_secteur' => $secteur->id_secteur,
        ])->assertOk()->assertJsonPath('data.type_compte', 'professionnel');

        $this->actingAs($utilisateur)->putJson('/api/v1/profil', ['type_compte' => 'particulier'])
            ->assertOk()
            ->assertJsonPath('data.id_secteur', null);
    }

    public function test_passage_en_professionnel_sans_secteur_est_rejete(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->actingAs($utilisateur)->putJson('/api/v1/profil', ['type_compte' => 'professionnel'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('id_secteur');
    }
}
