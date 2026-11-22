<?php

namespace App\Filament\Resources\Categories\Pages;

use App\Enums\ActionJournal;
use App\Filament\Concerns\JournaliseLesModifications;
use App\Filament\Resources\Categories\CategorieResource;
use Filament\Resources\Pages\CreateRecord;

class CreateCategorie extends CreateRecord
{
    use JournaliseLesModifications;

    protected static string $resource = CategorieResource::class;

    protected static function actionJournal(): ActionJournal
    {
        return ActionJournal::CategorieCreee;
    }
}
