<?php

namespace App\Http\Requests\Annonce;

use Illuminate\Foundation\Http\FormRequest;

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
            'prix_par_jour' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:999999.99'],
            'ville' => ['sometimes', 'nullable', 'string', 'max:255'],
            'quartier' => ['sometimes', 'nullable', 'string', 'max:255'],
            'adresse' => ['sometimes', 'nullable', 'string', 'max:255'],
            // Sans "sometimes" : la latitude et la longitude vont toujours ensemble.
            'latitude' => ['nullable', 'numeric', 'between:-90,90', 'required_with:longitude'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180', 'required_with:latitude'],
            'id_categorie' => ['sometimes', 'required', 'exists:categorie,id_categorie'],
        ];
    }
}
