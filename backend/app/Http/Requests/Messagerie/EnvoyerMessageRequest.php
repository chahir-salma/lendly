<?php

namespace App\Http\Requests\Messagerie;

use Illuminate\Foundation\Http\FormRequest;

/** Contenu d'un message (premier contact ou reponse). L'autorisation est dans ConversationPolicy. */
class EnvoyerMessageRequest extends FormRequest
{
    public const LONGUEUR_MAX = 2000;

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'contenu' => ['required', 'string', 'max:'.self::LONGUEUR_MAX],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'contenu.required' => 'Écrivez votre message.',
            'contenu.max' => 'Votre message est trop long ('.self::LONGUEUR_MAX.' caractères maximum).',
        ];
    }
}
