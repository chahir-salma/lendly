<?php

namespace App\Http\Requests\Annonce;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RechercherAnnonceRequest extends FormRequest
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
            'id_categorie' => ['nullable', 'integer', 'exists:categorie,id_categorie'],
            'id_secteur' => ['nullable', 'integer', 'exists:secteur_activite,id_secteur'],
            'ville' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90', 'required_with:longitude'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180', 'required_with:latitude'],
            'rayon_km' => ['nullable', 'numeric', 'min:1', 'max:500'],
            'par_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'tri' => ['nullable', Rule::in(['recentes', 'prix_croissant', 'prix_decroissant'])],
        ];
    }
}
