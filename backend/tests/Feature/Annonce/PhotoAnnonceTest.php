<?php

namespace Tests\Feature\Annonce;

use App\Enums\StatutAnnonce;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PhotoAnnonceTest extends TestCase
{
    use RefreshDatabase;

    private function creerAnnonce(Utilisateur $proprietaire): Annonce
    {
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        return Annonce::create([
            'titre' => 'Annonce',
            'description' => 'Description',
            'type_offre' => TypeOffre::Location,
            'prix_par_jour' => 10,
            'statut' => StatutAnnonce::EnModeration,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    public function test_la_premiere_photo_devient_principale_par_defaut(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo1.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.est_principale', true);
    }

    public function test_la_deuxieme_photo_n_est_pas_principale(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo1.jpg', 100, 'image/jpeg'),
        ]);

        $response = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo2.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.est_principale', false);
    }

    public function test_definir_une_nouvelle_photo_principale_retire_l_ancienne(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $premiere = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo1.jpg', 100, 'image/jpeg'),
        ])->json('data.id');

        $deuxieme = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo2.jpg', 100, 'image/jpeg'),
        ])->json('data.id');

        $response = $this->actingAs($proprietaire)
            ->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos/{$deuxieme}/principale");

        $response->assertOk();
        $this->assertDatabaseHas('photo', ['id_photo' => $deuxieme, 'est_principale' => true]);
        $this->assertDatabaseHas('photo', ['id_photo' => $premiere, 'est_principale' => false]);
    }

    public function test_suppression_de_photo(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $idPhoto = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo1.jpg', 100, 'image/jpeg'),
        ])->json('data.id');

        $response = $this->actingAs($proprietaire)
            ->deleteJson("/api/v1/annonces/{$annonce->id_annonce}/photos/{$idPhoto}");

        $response->assertNoContent();
        $this->assertDatabaseMissing('photo', ['id_photo' => $idPhoto]);
    }

    public function test_un_autre_utilisateur_ne_peut_pas_gerer_les_photos(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $autre = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($autre)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo1.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertStatus(403);
    }

    public function test_les_urls_des_variantes_retombent_sur_l_original_sans_variante(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        // Fichier qui n'est pas une vraie image : aucune variante possible.
        $response = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo.jpg', 100, 'image/jpeg'),
        ]);

        $response->assertCreated();
        $url = $response->json('data.url');
        $response->assertJsonPath('data.url_miniature', $url);
        $response->assertJsonPath('data.url_moyenne', $url);
    }

    public function test_les_variantes_sont_generees_avec_gd(): void
    {
        if (! extension_loaded('gd')) {
            $this->markTestSkipped('Extension GD absente.');
        }

        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->image('photo.jpg', 2000, 1500),
        ]);

        $response->assertCreated();
        $photo = $annonce->photos()->first();
        $this->assertNotNull($photo->chemin_miniature);
        Storage::disk('public')->assertExists([$photo->chemin_miniature, $photo->chemin_moyenne]);
        $this->assertSame(480, getimagesizefromstring(Storage::disk('public')->get($photo->chemin_miniature))[0]);
    }

    public function test_ajouter_une_photo_a_une_annonce_publiee_la_repasse_en_moderation(): void
    {
        Storage::fake('public');
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $annonce->update(['statut' => StatutAnnonce::Publiee]);

        $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/photos", [
            'photo' => UploadedFile::fake()->create('photo.jpg', 100, 'image/jpeg'),
        ])->assertCreated();

        $this->assertSame(StatutAnnonce::EnModeration, $annonce->fresh()->statut);
    }
}
