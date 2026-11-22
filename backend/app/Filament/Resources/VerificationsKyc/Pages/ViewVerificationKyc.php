<?php

namespace App\Filament\Resources\VerificationsKyc\Pages;

use App\Filament\Resources\VerificationsKyc\VerificationKycResource;
use Filament\Resources\Pages\ViewRecord;

class ViewVerificationKyc extends ViewRecord
{
    protected static string $resource = VerificationKycResource::class;

    public function getTitle(): string
    {
        return "Dossier de {$this->record->utilisateur->prenom} {$this->record->utilisateur->nom}";
    }

    protected function getHeaderActions(): array
    {
        return [
            VerificationKycResource::actionValider(),
            VerificationKycResource::actionDemanderComplements(),
        ];
    }
}
