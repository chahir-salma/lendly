<?php

namespace App\Filament\Resources\Secteurs\Pages;

use App\Enums\ActionJournal;
use App\Filament\Concerns\JournaliseLesModifications;
use App\Filament\Resources\Secteurs\SecteurActiviteResource;
use Filament\Resources\Pages\EditRecord;

class EditSecteur extends EditRecord
{
    use JournaliseLesModifications;

    protected static string $resource = SecteurActiviteResource::class;

    protected static function actionJournal(): ActionJournal
    {
        return ActionJournal::SecteurModifie;
    }
}
