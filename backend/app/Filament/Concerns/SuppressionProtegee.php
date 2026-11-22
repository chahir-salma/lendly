<?php

namespace App\Filament\Concerns;

use App\Enums\ActionJournal;
use App\Services\JournalAdminService;
use Filament\Actions\DeleteAction;
use Filament\Notifications\Notification;
use Illuminate\Database\Eloquent\Model;

/**
 * Suppression refusee tant que l'element est utilise (annonces d'une
 * categorie, membres d'un secteur), avec un message clair ; sinon
 * suppression journalisee.
 */
trait SuppressionProtegee
{
    /** Message si l'element est encore utilise, null s'il peut etre supprime. */
    abstract public static function raisonDeNePasSupprimer(Model $record): ?string;

    abstract protected static function actionSuppression(): ActionJournal;

    public static function actionSupprimer(): DeleteAction
    {
        return DeleteAction::make()
            ->before(function (DeleteAction $action, Model $record) {
                if ($raison = static::raisonDeNePasSupprimer($record)) {
                    Notification::make()->danger()->title('Suppression impossible')->body($raison)->persistent()->send();
                    $action->cancel();
                }
            })
            ->after(fn (Model $record) => app(JournalAdminService::class)->enregistrer(
                static::actionSuppression(),
                $record,
                $record->only($record->getFillable()),
            ));
    }
}
