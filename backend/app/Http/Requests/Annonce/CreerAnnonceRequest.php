<?php

namespace App\Http\Requests\Annonce;

use App\Models\Annonce;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
            'type_offre' => ['required', Rule::in(['location', 'pret'])],
            'prix_par_jour' => ['required_if:type_offre,location', 'numeric', 'min:0'],
            'ville' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'id_categorie' => ['required', 'exists:categorie,id_categorie'],
        ];
    }
}
