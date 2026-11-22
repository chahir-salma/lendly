<?php

namespace App\Filament\Resources\Categories;

use App\Enums\ActionJournal;
use App\Enums\IconeCategorie;
use App\Enums\PermissionAdmin;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Concerns\SuppressionProtegee;
use App\Filament\Resources\Categories\Pages\CreateCategorie;
use App\Filament\Resources\Categories\Pages\EditCategorie;
use App\Filament\Resources\Categories\Pages\ListCategories;
use App\Models\Categorie;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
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

/** Categories d'annonces (gerees depuis le back-office). */
class CategorieResource extends Resource
{
    use AutorisationParPermission;
    use SuppressionProtegee;

    protected static ?string $model = Categorie::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTag;

    protected static string|UnitEnum|null $navigationGroup = 'Contenus';

    protected static ?string $modelLabel = 'catégorie';

    protected static ?string $pluralModelLabel = 'catégories';

    protected static ?int $navigationSort = 20;

    protected static ?string $recordTitleAttribute = 'nom';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::CataloguesGerer;
    }

    /** La suppression passe par actionSupprimer (refusee si des annonces l'utilisent). */
    protected static function actionsInterdites(): array
    {
        return ['deleteAny', 'forceDelete', 'forceDeleteAny'];
    }

    protected static function actionSuppression(): ActionJournal
    {
        return ActionJournal::CategorieSupprimee;
    }

    public static function raisonDeNePasSupprimer(Model $record): ?string
    {
        $nombre = $record->annonces()->count();

        return $nombre > 0
            ? "Cette catégorie est utilisée par {$nombre} annonce(s). Déplacez ces annonces vers une autre catégorie avant de la supprimer."
            : null;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('nom')->label('Nom')->required()->maxLength(255)->unique(ignoreRecord: true)
                ->live(onBlur: true)
                ->afterStateUpdated(fn (string $operation, ?string $state, Set $set) => $operation === 'create' ? $set('slug', Str::slug((string) $state)) : null),
            TextInput::make('slug')->label('Identifiant dans l’adresse (slug)')->required()->maxLength(255)
                ->unique(ignoreRecord: true)->alphaDash()
                ->helperText('Généré à partir du nom. Le modifier change les liens existants vers cette catégorie.'),
            // Facultative : sans icone connue, le site affiche une icone par defaut.
            Select::make('icone')->label('Icône (facultatif)')->options(IconeCategorie::options())
                ->placeholder('Icône par défaut')
                ->helperText('Sans icône, la catégorie s’affiche sur le site avec une icône par défaut.'),
            Textarea::make('description')->label('Description')->rows(3)->maxLength(500)->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('nom')
            ->columns([
                TextColumn::make('nom')->label('Nom')->searchable()->sortable(),
                TextColumn::make('slug')->label('Slug'),
                TextColumn::make('icone')->label('Icône')
                    ->formatStateUsing(fn (?string $state) => IconeCategorie::tryFrom((string) $state)?->libelle() ?? 'Icône par défaut')
                    ->placeholder('Icône par défaut'),
                TextColumn::make('annonces_count')->label('Annonces')->counts('annonces')->sortable(),
            ])
            ->recordActions([
                EditAction::make(),
                static::actionSupprimer(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListCategories::route('/'),
            'create' => CreateCategorie::route('/create'),
            'edit' => EditCategorie::route('/{record}/edit'),
        ];
    }
}
