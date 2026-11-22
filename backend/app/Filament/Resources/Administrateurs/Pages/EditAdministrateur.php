<?php

namespace App\Filament\Resources\Administrateurs\Pages;

use App\Enums\ActionJournal;
use App\Filament\Resources\Administrateurs\AdministrateurResource;
use App\Services\JournalAdminService;
use Filament\Resources\Pages\EditRecord;

class EditAdministrateur extends EditRecord
{
    protected static string $resource = AdministrateurResource::class;

    /** @var array<string, mixed> */
    private array $modifications = [];

    protected function mutateFormDataBeforeSave(array $data): array
    {
        // Son propre role et son activation ne se modifient pas (champs desactives).
        if (AdministrateurResource::estMoiMeme($this->record)) {
            unset($data['id_role'], $data['actif']);
        }

        return $data;
    }

    protected function afterSave(): void
    {
        $this->modifications = collect($this->record->getChanges())
            ->except(['mot_de_passe', 'remember_token'])
            ->all();

        if ($this->record->wasChanged('mot_de_passe')) {
            $this->modifications['mot_de_passe'] = 'modifié';
        }

        if ($this->modifications) {
            app(JournalAdminService::class)->enregistrer(ActionJournal::AdministrateurModifie, $this->record, $this->modifications);
        }
    }
}
