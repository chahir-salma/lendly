<?php

namespace App\Filament\Resources\Administrateurs\Pages;

use App\Enums\ActionJournal;
use App\Filament\Resources\Administrateurs\AdministrateurResource;
use App\Services\JournalAdminService;
use Filament\Resources\Pages\CreateRecord;

class CreateAdministrateur extends CreateRecord
{
    protected static string $resource = AdministrateurResource::class;

    protected function afterCreate(): void
    {
        app(JournalAdminService::class)->enregistrer(ActionJournal::AdministrateurCree, $this->record, [
            'email' => $this->record->email,
            'role' => $this->record->role?->nom,
        ]);
    }
}
