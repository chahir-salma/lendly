<?php

namespace App\Services;

use App\Enums\ActionJournal;
use App\Models\Administrateur;
use App\Models\JournalAdmin;
use Illuminate\Database\Eloquent\Model;
use LogicException;

/**
 * Journal des actions d'administration (regle de gestion 20) : toute action
 * sensible du back-office passe par ce service, y compris la consultation
 * des documents d'identite.
 */
class JournalAdminService
{
    /**
     * @param  array<string, mixed>  $details
     */
    public function enregistrer(ActionJournal $action, ?Model $cible = null, array $details = [], ?Administrateur $administrateur = null): JournalAdmin
    {
        $administrateur ??= auth('admin')->user();

        if (! $administrateur instanceof Administrateur) {
            throw new LogicException('Action d’administration sans administrateur connecté.');
        }

        return JournalAdmin::create([
            'action' => $action->value,
            'cible_type' => $cible ? class_basename($cible) : null,
            'cible_id' => $cible?->getKey(),
            'details' => $details ? json_encode($details, JSON_UNESCAPED_UNICODE) : null,
            'adresse_ip' => request()->ip(),
            'id_admin' => $administrateur->id_admin,
        ]);
    }
}
