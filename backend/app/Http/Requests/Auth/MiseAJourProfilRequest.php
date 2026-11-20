<?php

namespace App\Http\Requests\Auth;

use App\Enums\TypeCompte;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MiseAJourProfilRequest extends FormRequest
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
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'required', 'string', 'max:255'],
            'telephone' => ['sometimes', 'required', 'string', 'max:30'],
            'ville' => ['sometimes', 'nullable', 'string', 'max:255'],
            'type_compte' => ['sometimes', 'required', Rule::enum(TypeCompte::class)],
            'id_secteur' => ['sometimes', 'nullable', 'required_if:type_compte,professionnel', 'integer', 'exists:secteur_activite,id_secteur'],
        ];
    }
}
