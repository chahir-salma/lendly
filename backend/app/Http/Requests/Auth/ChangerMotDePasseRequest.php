<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ChangerMotDePasseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'mot_de_passe_actuel' => ['required', 'string'],
            'mot_de_passe' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ];
    }
}
