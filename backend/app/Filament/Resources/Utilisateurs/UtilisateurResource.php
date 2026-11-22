<?php

namespace App\Filament\Resources\Utilisateurs;

use App\Enums\PermissionAdmin;
use App\Enums\StatutCompte;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Resources\Utilisateurs\Pages\ListUtilisateurs;
use App\Filament\Resources\Utilisateurs\Pages\ViewUtilisateur;
use App\Models\Administrateur;
use App\Models\Utilisateur;
use App\Services\Admin\GestionUtilisateurService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ActionGroup;
use Filament\Actions\ViewAction;
use Filament\Facades\Filament;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

/** Utilisateurs du site : consultation, blocage et deblocage. */
class UtilisateurResource extends Resource
{
    use AutorisationParPermission;

    protected static ?string $model = Utilisateur::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;

    protected static string|UnitEnum|null $navigationGroup = 'Membres';

    protected static ?string $modelLabel = 'utilisateur';

    protected static ?string $pluralModelLabel = 'utilisateurs';

    protected static ?int $navigationSort = 10;

    protected static ?string $recordTitleAttribute = 'email';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::UtilisateursConsulter;
    }

    /** Les comptes se creent sur le site ; l'administration ne les modifie pas ici. */
    protected static function actionsInterdites(): array
    {
        return ['create', 'update', 'delete', 'deleteAny', 'forceDelete', 'forceDeleteAny', 'replicate'];
    }

    /** @return array<string, string> */
    public static function libellesStatutCompte(): array
    {
        return ['actif' => 'Actif', 'bloque' => 'Bloqué', 'en_attente' => 'En attente'];
    }

    /** @return array<string, string> */
    public static function libellesStatutKyc(): array
    {
        return ['non_verifie' => 'Non vérifié', 'en_attente' => 'En attente', 'verifie' => 'Vérifié', 'a_completer' => 'À compléter'];
    }

    /** @return array<string, string> */
    public static function libellesTypeCompte(): array
    {
        return ['particulier' => 'Particulier', 'professionnel' => 'Professionnel'];
    }

    private static function valeur(mixed $etat): string
    {
        return $etat instanceof BackedEnum ? (string) $etat->value : (string) $etat;
    }

    public static function peutBloquer(): bool
    {
        $administrateur = Filament::auth()->user();

        return $administrateur instanceof Administrateur && $administrateur->aLaPermission(PermissionAdmin::UtilisateursBloquer);
    }

    public static function actionBloquer(): Action
    {
        return Action::make('bloquer')
            ->label('Bloquer')
            ->icon(Heroicon::OutlinedNoSymbol)
            ->color('danger')
            ->visible(fn (Utilisateur $record) => static::peutBloquer() && $record->statut_compte !== StatutCompte::Bloque)
            ->modalHeading('Bloquer ce compte')
            ->modalDescription('Connexion refusée, annonces masquées, demandes en attente sur ses annonces refusées et demandes qu’il a envoyées annulées. Les réservations acceptées ou en cours ne changent pas : traitez-les à la main. L’utilisateur reçoit un e-mail avec le motif.')
            ->schema([
                Textarea::make('motif')->label('Motif (envoyé à l’utilisateur)')->required()->maxLength(1000)->rows(3),
            ])
            ->action(function (Utilisateur $record, array $data) {
                $refusees = app(GestionUtilisateurService::class)->bloquer($record, $data['motif']);
                Notification::make()->success()
                    ->title('Compte bloqué')
                    ->body($refusees > 0 ? "{$refusees} demande(s) en attente refusée(s) automatiquement." : null)
                    ->send();
            });
    }

    public static function actionDebloquer(): Action
    {
        return Action::make('debloquer')
            ->label('Débloquer')
            ->icon(Heroicon::OutlinedLockOpen)
            ->color('success')
            ->visible(fn (Utilisateur $record) => static::peutBloquer() && $record->statut_compte === StatutCompte::Bloque)
            ->requiresConfirmation()
            ->modalDescription('Le compte redevient actif et ses annonces publiées réapparaissent sur le site.')
            ->action(function (Utilisateur $record) {
                app(GestionUtilisateurService::class)->debloquer($record);
                Notification::make()->success()->title('Compte débloqué')->send();
            });
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Identité')->columns(2)->schema([
                TextEntry::make('prenom')->label('Prénom'),
                TextEntry::make('nom')->label('Nom'),
                TextEntry::make('email')->label('E-mail')->copyable(),
                TextEntry::make('telephone')->label('Téléphone')->placeholder('—'),
                TextEntry::make('ville')->label('Ville')->placeholder('—'),
                TextEntry::make('type_compte')->label('Type de compte')
                    ->formatStateUsing(fn ($state) => static::libellesTypeCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('secteur.nom')->label('Secteur d’activité')->placeholder('—'),
                TextEntry::make('date_inscription')->label('Inscrit le')->dateTime('d/m/Y'),
            ]),
            Section::make('Statuts')->columns(2)->schema([
                TextEntry::make('statut_compte')->label('Compte')->badge()
                    ->color(fn ($state) => static::valeur($state) === StatutCompte::Bloque->value ? 'danger' : 'success')
                    ->formatStateUsing(fn ($state) => static::libellesStatutCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('statut_kyc')->label('Vérification d’identité')->badge()
                    ->color(fn ($state) => match (static::valeur($state)) {
                        'verifie' => 'success',
                        'a_completer' => 'warning',
                        'en_attente' => 'info',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn ($state) => static::libellesStatutKyc()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('annonces_count')->label('Annonces')->state(fn (Utilisateur $record) => $record->annonces()->count()),
                TextEntry::make('reservations_count')->label('Réservations en tant qu’emprunteur')
                    ->state(fn (Utilisateur $record) => $record->reservations()->count()),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('date_inscription', 'desc')
            ->columns([
                TextColumn::make('prenom')->label('Prénom')->searchable(),
                TextColumn::make('nom')->label('Nom')->searchable()->sortable(),
                TextColumn::make('email')->label('E-mail')->searchable(),
                TextColumn::make('type_compte')->label('Type')->toggleable()
                    ->formatStateUsing(fn ($state) => static::libellesTypeCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('statut_compte')->label('Compte')->badge()
                    ->color(fn ($state) => static::valeur($state) === StatutCompte::Bloque->value ? 'danger' : 'success')
                    ->formatStateUsing(fn ($state) => static::libellesStatutCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('statut_kyc')->label('Identité')->badge()
                    ->color(fn ($state) => match (static::valeur($state)) {
                        'verifie' => 'success',
                        'a_completer' => 'warning',
                        'en_attente' => 'info',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn ($state) => static::libellesStatutKyc()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('date_inscription')->label('Inscrit le')->date('d/m/Y')->sortable(),
            ])
            ->filters([
                SelectFilter::make('statut_compte')->label('Compte')->options(static::libellesStatutCompte()),
                SelectFilter::make('statut_kyc')->label('Identité')->options(static::libellesStatutKyc()),
                SelectFilter::make('type_compte')->label('Type')->options(static::libellesTypeCompte()),
            ])
            ->recordActions([
                ViewAction::make(),
                ActionGroup::make([
                    static::actionBloquer(),
                    static::actionDebloquer(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListUtilisateurs::route('/'),
            'view' => ViewUtilisateur::route('/{record}'),
        ];
    }
}
