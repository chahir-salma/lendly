<?php

namespace App\Filament\Resources\Administrateurs\Pages;

use App\Filament\Resources\Administrateurs\AdministrateurResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListAdministrateurs extends ListRecords
{
    protected static string $resource = AdministrateurResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
