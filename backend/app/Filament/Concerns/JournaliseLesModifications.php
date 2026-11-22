<?php

namespace App\Filament\Concerns;

use App\Enums\ActionJournal;
use App\Services\JournalAdminService;

/**
 * Pages de creation et de modification du back-office : inscrit
 * l'operation au journal avec les champs modifies.
 */
trait JournaliseLesModifications
{
    abstract protected static function actionJournal(): ActionJournal;

    protected function afterCreate(): void
    {
        app(JournalAdminService::class)->enregistrer(static::actionJournal(), $this->record, $this->record->only($this->record->getFillable()));
    }

    protected function afterSave(): void
    {
        $modifications = $this->record->getChanges();

        if ($modifications) {
            app(JournalAdminService::class)->enregistrer(static::actionJournal(), $this->record, $modifications);
        }
    }
}
