<?php

namespace App\Filament\Resources\Administrateurs;

use App\Enums\ActionJournal;
use App\Enums\PermissionAdmin;
use App\Enums\RoleAdmin;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Resources\Administrateurs\Pages\CreateAdministrateur;
use App\Filament\Resources\Administrateurs\Pages\EditAdministrateur;
use App\Filament\Resources\Administrateurs\Pages\ListAdministrateurs;
use App\Models\Administrateur;
use App\Models\Role;
use App\Services\JournalAdminService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Facades\Filament;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

/** Comptes du back-office : creation, role, activation (super-administrateur). */
class AdministrateurResource extends Resource
{
    use AutorisationParPermission;

    protected static ?string $model = Administrateur::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShieldCheck;

    protected static string|UnitEnum|null $navigationGroup = 'Administration';

    protected static ?string $modelLabel = 'administrateur';

    protected static ?string $pluralModelLabel = 'administrateurs';

    protected static ?int $navigationSort = 10;

    protected static ?string $recordTitleAttribute = 'nom';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::AdministrateursGerer;
    }

    /** Pas de suppression : un compte se desactive (le journal garde ses actions). */
    protected static function actionsInterdites(): array
    {
        return ['delete', 'deleteAny', 'forceDelete', 'forceDeleteAny'];
    }

    public static function estMoiMeme(?Administrateur $administrateur): bool
    {
        return $administrateur !== null && $administrateur->is(Filament::auth()->user());
    }

    /** @return array<int, string> */
    public static function optionsRoles(): array
    {
        return Role::query()->pluck('nom', 'id_role')
            ->map(fn (string $nom) => RoleAdmin::tryFrom($nom)?->libelle() ?? $nom)
            ->all();
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('nom')->label('Nom')->required()->maxLength(255),
            TextInput::make('email')->label('E-mail')->email()->required()->maxLength(255)
                ->unique(ignoreRecord: true),
            Select::make('id_role')->label('Rôle')->options(fn () => static::optionsRoles())->required()
                // Pas de changement de son propre role (evite de perdre ses droits).
                ->disabled(fn (?Administrateur $record) => static::estMoiMeme($record)),
            Toggle::make('actif')->label('Compte actif')->default(true)
                ->disabled(fn (?Administrateur $record) => static::estMoiMeme($record)),
            TextInput::make('mot_de_passe')->label(fn (string $operation) => $operation === 'create' ? 'Mot de passe' : 'Nouveau mot de passe (facultatif)')
                ->password()->revealable()->minLength(12)
                ->required(fn (string $operation) => $operation === 'create')
                ->dehydrated(fn (?string $state) => filled($state)),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nom')->label('Nom')->searchable()->sortable(),
                TextColumn::make('email')->label('E-mail')->searchable(),
                TextColumn::make('role.nom')->label('Rôle')->badge()
                    ->formatStateUsing(fn (?string $state) => RoleAdmin::tryFrom((string) $state)?->libelle() ?? $state),
                IconColumn::make('actif')->label('Actif')->boolean(),
                IconColumn::make('double_authentification')->label('Double authentification')->boolean()
                    ->state(fn (Administrateur $record) => filled($record->getAppAuthenticationSecret())),
                TextColumn::make('date_creation')->label('Créé le')->date('d/m/Y')->sortable(),
            ])
            ->recordActions([
                EditAction::make(),
                Action::make('reinitialiserDoubleAuthentification')
                    ->label('Réinitialiser la double authentification')
                    ->icon(Heroicon::OutlinedKey)
                    ->color('warning')
                    ->requiresConfirmation()
                    ->modalDescription('L’administrateur devra configurer à nouveau son application d’authentification à sa prochaine connexion (téléphone perdu, par exemple).')
                    ->visible(fn (Administrateur $record) => filled($record->getAppAuthenticationSecret()) && ! static::estMoiMeme($record))
                    ->action(function (Administrateur $record) {
                        $record->saveAppAuthenticationSecret(null);
                        $record->saveAppAuthenticationRecoveryCodes(null);
                        app(JournalAdminService::class)->enregistrer(ActionJournal::AdministrateurModifie, $record, ['double_authentification' => 'réinitialisée']);
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListAdministrateurs::route('/'),
            'create' => CreateAdministrateur::route('/create'),
            'edit' => EditAdministrateur::route('/{record}/edit'),
        ];
    }
}
