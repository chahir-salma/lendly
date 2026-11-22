<?php

namespace App\Filament\Resources\Annonces\Pages;

use App\Filament\Resources\Annonces\AnnonceResource;
use Filament\Resources\Pages\ViewRecord;

class ViewAnnonce extends ViewRecord
{
    protected static string $resource = AnnonceResource::class;

    protected function getHeaderActions(): array
    {
        return [
            AnnonceResource::actionPublier(),
            AnnonceResource::actionRefuser(),
            AnnonceResource::actionRetirer(),
        ];
    }
}
