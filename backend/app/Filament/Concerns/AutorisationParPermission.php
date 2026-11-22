<?php

namespace App\Filament\Concerns;

use App\Enums\PermissionAdmin;
use App\Models\Administrateur;
use BackedEnum;
use Filament\Facades\Filament;
use Illuminate\Auth\Access\Response;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use UnitEnum;

/**
 * Autorisation des ressources du back-office par permission du role de
 * l'administrateur (et non par les Policies du site, ecrites pour les
 * utilisateurs). Chaque ressource declare sa permission et les actions
 * qu'elle n'autorise jamais (ex. journal en lecture seule).
 */
trait AutorisationParPermission
{
    abstract protected static function permission(): PermissionAdmin;

    /**
     * Actions Filament refusees quelle que soit la permission (create,
     * update, delete, deleteAny...).
     *
     * @return string[]
     */
    protected static function actionsInterdites(): array
    {
        return [];
    }

    /**
     * Titres en francais : majuscule au premier mot seulement (Filament met
     * une majuscule a chaque mot, a l'anglaise).
     */
    public static function getTitleCaseModelLabel(): string
    {
        return Str::ucfirst(static::getModelLabel());
    }

    public static function getTitleCasePluralModelLabel(): string
    {
        return Str::ucfirst(static::getPluralModelLabel());
    }

    public static function getAuthorizationResponse(string|UnitEnum $action, ?Model $record = null): Response
    {
        $action = match (true) {
            $action instanceof BackedEnum => (string) $action->value,
            $action instanceof UnitEnum => $action->name,
            default => $action,
        };

        if (in_array($action, static::actionsInterdites(), true)) {
            return Response::deny();
        }

        $administrateur = Filament::auth()->user();

        return $administrateur instanceof Administrateur && $administrateur->aLaPermission(static::permission())
            ? Response::allow()
            : Response::deny();
    }
}
