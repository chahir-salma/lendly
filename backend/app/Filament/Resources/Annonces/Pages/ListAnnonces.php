<?php

namespace App\Filament\Resources\Annonces\Pages;

use App\Filament\Resources\Annonces\AnnonceResource;
use Filament\Resources\Pages\ListRecords;

class ListAnnonces extends ListRecords
{
    protected static string $resource = AnnonceResource::class;
}
