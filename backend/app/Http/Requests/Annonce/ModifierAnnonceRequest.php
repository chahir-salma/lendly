<?php

namespace App\Http\Requests\Annonce;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ModifierAnnonceRequest extends FormRequest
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
            'titre' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'type_offre' => ['sometimes', 'required', Rule::in(['location', 'pret'])],
            'prix_par_jour' => ['sometimes', 'required_if:type_offre,location', 'numeric', 'min:0'],
            'ville' => ['sometimes', 'nullable', 'string', 'max:255'],
            'latitude' => ['sometimes', 'nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
            'id_categorie' => ['sometimes', 'required', 'exists:categorie,id_categorie'],
        ];
    }
}
