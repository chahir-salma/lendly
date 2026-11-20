<?php

namespace Tests\Feature\Contact;

use App\Mail\MessageContactMail;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactTest extends TestCase
{
    private function donneesValides(): array
    {
        return [
            'nom' => 'Salma',
            'email' => 'salma@example.com',
            'telephone' => '0600000000',
            'sujet' => 'Question sur la location',
            'message' => 'Bonjour, comment fonctionne la caution ?',
        ];
    }

    public function test_message_valide_est_envoye_a_l_adresse_de_contact(): void
    {
        Mail::fake();
        config(['services.contact.email' => 'equipe@lendly.test']);

        $response = $this->postJson('/api/v1/contact', $this->donneesValides());

        $response->assertOk();
        Mail::assertSent(MessageContactMail::class, function (MessageContactMail $mail) {
            return $mail->hasTo('equipe@lendly.test')
                && $mail->hasReplyTo('salma@example.com')
                && $mail->hasSubject('[Contact Lendly] Question sur la location');
        });
    }

    public function test_champs_obligatoires_sont_valides(): void
    {
        Mail::fake();
        config(['services.contact.email' => 'equipe@lendly.test']);

        $response = $this->postJson('/api/v1/contact', ['email' => 'pas-un-email', 'message' => 'court']);

        $response->assertUnprocessable()->assertJsonValidationErrors(['nom', 'email', 'sujet', 'message']);
        Mail::assertNothingSent();
    }

    public function test_sans_adresse_configuree_le_service_est_indisponible(): void
    {
        Mail::fake();
        config(['services.contact.email' => null]);

        $response = $this->postJson('/api/v1/contact', $this->donneesValides());

        $response->assertStatus(503);
        Mail::assertNothingSent();
    }
}
