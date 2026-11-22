<?php

namespace App\Filament\Resources\Secteurs\Pages;

use App\Enums\ActionJournal;
use App\Filament\Concerns\JournaliseLesModifications;
use App\Filament\Resources\Secteurs\SecteurActiviteResource;
use Filament\Resources\Pages\CreateRecord;

class CreateSecteur extends CreateRecord
{
    use JournaliseLesModifications;

    protected static string $resource = SecteurActiviteResource::class;

    protected static function actionJournal(): ActionJournal
    {
        return ActionJournal::SecteurCree;
    }
}
