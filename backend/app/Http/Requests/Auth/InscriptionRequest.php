<?php

namespace App\Http\Requests\Auth;

use App\Enums\TypeCompte;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class InscriptionRequest extends FormRequest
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
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:utilisateur,email'],
            'telephone' => ['required', 'string', 'max:30'],
            'mot_de_passe' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
            'type_compte' => ['required', Rule::enum(TypeCompte::class)],
            'id_secteur' => ['nullable', 'required_if:type_compte,professionnel', 'integer', 'exists:secteur_activite,id_secteur'],
        ];
    }
}
