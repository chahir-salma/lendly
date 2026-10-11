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
}
