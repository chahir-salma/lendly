<?php

namespace App\Http\Requests\Annonce;

use App\Models\Annonce;
use Illuminate\Foundation\Http\FormRequest;

class CreerAnnonceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Annonce::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'titre' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            // Location payante uniquement : le prix par jour est fixe par le proprietaire.
            'prix_par_jour' => ['required', 'numeric', 'gt:0', 'max:999999.99'],
            'ville' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'id_categorie' => ['required', 'exists:categorie,id_categorie'],
        ];
    }
}
