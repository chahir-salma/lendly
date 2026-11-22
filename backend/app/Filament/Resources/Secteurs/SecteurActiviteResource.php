<?php

namespace App\Filament\Resources\Secteurs;

use App\Enums\ActionJournal;
use App\Enums\PermissionAdmin;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Concerns\SuppressionProtegee;
use App\Filament\Resources\Secteurs\Pages\CreateSecteur;
use App\Filament\Resources\Secteurs\Pages\EditSecteur;
use App\Filament\Resources\Secteurs\Pages\ListSecteurs;
use App\Models\SecteurActivite;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use UnitEnum;

/** Secteurs d'activite des comptes professionnels (geres depuis le back-office). */
class SecteurActiviteResource extends Resource
{
    use AutorisationParPermission;
    use SuppressionProtegee;

    protected static ?string $model = SecteurActivite::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBriefcase;

    protected static string|UnitEnum|null $navigationGroup = 'Contenus';

    protected static ?string $modelLabel = 'secteur d’activité';

    protected static ?string $pluralModelLabel = 'secteurs d’activité';

    protected static ?string $slug = 'secteurs';

    protected static ?string $navigationLabel = 'Secteurs d’activité';

    protected static ?int $navigationSort = 30;

    protected static ?string $recordTitleAttribute = 'nom';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::CataloguesGerer;
    }

    protected static function actionsInterdites(): array
    {
        return ['deleteAny', 'forceDelete', 'forceDeleteAny'];
    }

    protected static function actionSuppression(): ActionJournal
    {
        return ActionJournal::SecteurSupprime;
    }

    public static function raisonDeNePasSupprimer(Model $record): ?string
    {
        $nombre = $record->utilisateurs()->count();

        return $nombre > 0
            ? "Ce secteur est choisi par {$nombre} compte(s) professionnel(s). Il ne peut pas être supprimé tant qu’il est utilisé."
            : null;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('nom')->label('Nom')->required()->maxLength(255)->unique(ignoreRecord: true)
                ->live(onBlur: true)
                ->afterStateUpdated(fn (string $operation, ?string $state, Set $set) => $operation === 'create' ? $set('slug', Str::slug((string) $state)) : null),
            TextInput::make('slug')->label('Identifiant dans l’adresse (slug)')->required()->maxLength(255)
                ->unique(ignoreRecord: true)->alphaDash(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('nom')
            ->columns([
                TextColumn::make('nom')->label('Nom')->searchable()->sortable(),
                TextColumn::make('slug')->label('Slug'),
                TextColumn::make('utilisateurs_count')->label('Comptes professionnels')->counts('utilisateurs')->sortable(),
            ])
            ->recordActions([
                EditAction::make(),
                static::actionSupprimer(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSecteurs::route('/'),
            'create' => CreateSecteur::route('/create'),
            'edit' => EditSecteur::route('/{record}/edit'),
        ];
    }
}
