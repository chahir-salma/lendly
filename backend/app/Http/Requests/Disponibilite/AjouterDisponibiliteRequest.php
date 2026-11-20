<?php

namespace App\Http\Requests\Disponibilite;

use Illuminate\Foundation\Http\FormRequest;

class AjouterDisponibiliteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('annonce'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'date_debut' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'date_fin' => ['required', 'date_format:Y-m-d', 'after_or_equal:date_debut'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date_debut.after_or_equal' => 'La période ne peut pas commencer dans le passé.',
            'date_fin.after_or_equal' => 'La date de fin doit être après la date de début.',
        ];
    }
}
