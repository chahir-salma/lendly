<?php

namespace App\Filament\Resources\Annonces;

use App\Enums\PermissionAdmin;
use App\Enums\StatutAnnonce;
use App\Enums\StatutCompte;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Resources\Annonces\Pages\ListAnnonces;
use App\Filament\Resources\Annonces\Pages\ViewAnnonce;
use App\Models\Annonce;
use App\Models\Photo;
use App\Services\Admin\ModerationAnnonceService;
use App\Support\Stockage;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

/** Moderation des annonces : publier, refuser, retirer. */
class AnnonceResource extends Resource
{
    use AutorisationParPermission;

    protected static ?string $model = Annonce::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMegaphone;

    protected static string|UnitEnum|null $navigationGroup = 'Contenus';

    protected static ?string $modelLabel = 'annonce';

    protected static ?string $pluralModelLabel = 'annonces';

    protected static ?int $navigationSort = 10;

    protected static ?string $recordTitleAttribute = 'titre';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::AnnoncesModerer;
    }

    /** Le contenu appartient au proprietaire : l'administration modere seulement. */
    protected static function actionsInterdites(): array
    {
        return ['create', 'update', 'delete', 'deleteAny', 'forceDelete', 'forceDeleteAny', 'replicate'];
    }

    public static function getNavigationBadge(): ?string
    {
        $nombre = Annonce::where('statut', StatutAnnonce::EnModeration->value)->count();

        return $nombre > 0 ? (string) $nombre : null;
    }

    /** @return array<string, string> */
    public static function libellesStatut(): array
    {
        return [
            'brouillon' => 'Brouillon',
            'en_moderation' => 'En modération',
            'publiee' => 'Publiée',
            'refusee' => 'Refusée',
            'archivee' => 'Archivée',
        ];
    }

    private static function valeur(mixed $etat): string
    {
        return $etat instanceof BackedEnum ? (string) $etat->value : (string) $etat;
    }

    /** Couleurs de statut communes au back-office (attente, valide, refus). */
    public static function couleurStatut(mixed $etat): string
    {
        return match (static::valeur($etat)) {
            'publiee' => 'success',
            'refusee' => 'danger',
            'en_moderation' => 'info',
            default => 'gray',
        };
    }

    private static function photoPrincipale(Annonce $annonce): ?Photo
    {
        return $annonce->photos->firstWhere('est_principale', true) ?? $annonce->photos->first();
    }

    public static function actionPublier(): Action
    {
        return Action::make('publier')
            ->label('Publier')
            ->icon(Heroicon::OutlinedCheckCircle)
            ->color('success')
            ->visible(fn (Annonce $record) => $record->statut === StatutAnnonce::EnModeration)
            ->requiresConfirmation()
            ->modalDescription('L’annonce sera visible sur le site. Le propriétaire reçoit une notification et un e-mail.')
            ->action(function (Annonce $record) {
                app(ModerationAnnonceService::class)->publier($record);
                Notification::make()->success()->title('Annonce publiée')->send();
            });
    }

    public static function actionRefuser(): Action
    {
        return Action::make('refuser')
            ->label('Refuser')
            ->icon(Heroicon::OutlinedXCircle)
            ->color('danger')
            ->visible(fn (Annonce $record) => $record->statut === StatutAnnonce::EnModeration)
            ->modalDescription('Le propriétaire reçoit le motif (notification et e-mail) et peut modifier son annonce pour la soumettre à nouveau.')
            ->schema([
                Textarea::make('motif')->label('Motif (envoyé au propriétaire)')->required()->maxLength(1000)->rows(3),
            ])
            ->action(function (Annonce $record, array $data) {
                app(ModerationAnnonceService::class)->refuser($record, $data['motif']);
                Notification::make()->success()->title('Annonce refusée')->send();
            });
    }

    public static function actionRetirer(): Action
    {
        return Action::make('retirer')
            ->label('Retirer du site')
            ->icon(Heroicon::OutlinedEyeSlash)
            ->color('danger')
            ->visible(fn (Annonce $record) => $record->statut === StatutAnnonce::Publiee)
            ->modalDescription('L’annonce n’est plus visible et ses demandes en attente sont refusées automatiquement. Les réservations acceptées ou en cours continuent jusqu’à leur fin. Le propriétaire reçoit le motif.')
            ->schema([
                Textarea::make('motif')->label('Motif (envoyé au propriétaire)')->required()->maxLength(1000)->rows(3),
            ])
            ->action(function (Annonce $record, array $data) {
                $refusees = app(ModerationAnnonceService::class)->retirer($record, $data['motif']);
                Notification::make()->success()->title('Annonce retirée')
                    ->body($refusees > 0 ? "{$refusees} demande(s) en attente refusée(s) automatiquement." : null)
                    ->send();
            });
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Photos')->schema([
                ImageEntry::make('photos_annonce')->hiddenLabel()
                    ->state(fn (Annonce $record) => $record->photos->sortBy('ordre')
                        ->map(fn (Photo $photo) => Stockage::url($photo->chemin_moyenne ?? $photo->chemin))->values()->all())
                    ->imageHeight(220)->placeholder('Aucune photo'),
            ]),
            Section::make('Annonce')->columns(3)->schema([
                TextEntry::make('titre')->label('Titre')->columnSpanFull(),
                TextEntry::make('description')->label('Description')->columnSpanFull(),
                TextEntry::make('categorie.nom')->label('Catégorie'),
                TextEntry::make('prix_par_jour')->label('Prix par jour')->money('MAD', locale: 'fr'),
                TextEntry::make('ville')->label('Ville')->placeholder('—'),
                TextEntry::make('statut')->label('Statut')->badge()
                    ->color(fn ($state) => static::couleurStatut($state))
                    ->formatStateUsing(fn ($state) => static::libellesStatut()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('motif_refus')->label('Motif du refus ou du retrait')->columnSpanFull()
                    ->visible(fn (Annonce $record) => filled($record->motif_refus)),
                TextEntry::make('date_creation')->label('Créée le')->dateTime('d/m/Y H:i'),
                TextEntry::make('date_modification')->label('Modifiée le')->dateTime('d/m/Y H:i')->placeholder('—'),
            ]),
            Section::make('Propriétaire')->columns(3)->schema([
                TextEntry::make('proprietaire.prenom')->label('Prénom'),
                TextEntry::make('proprietaire.nom')->label('Nom'),
                TextEntry::make('proprietaire.email')->label('E-mail'),
                TextEntry::make('proprietaire.statut_compte')->label('Compte')->badge()
                    ->color(fn ($state) => static::valeur($state) === StatutCompte::Bloque->value ? 'danger' : 'success')
                    ->formatStateUsing(fn ($state) => static::valeur($state) === StatutCompte::Bloque->value ? 'Bloqué' : 'Actif'),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with(['photos', 'proprietaire', 'categorie']))
            ->defaultSort('date_modification', 'asc')
            ->columns([
                ImageColumn::make('photo')->label('')->square()->imageSize(48)
                    ->state(fn (Annonce $record) => ($photo = static::photoPrincipale($record)) ? Stockage::url($photo->chemin_miniature ?? $photo->chemin) : null),
                TextColumn::make('titre')->label('Titre')->searchable()->limit(40),
                TextColumn::make('proprietaire.email')->label('Propriétaire')->searchable(),
                TextColumn::make('categorie.nom')->label('Catégorie'),
                TextColumn::make('prix_par_jour')->label('Prix / jour')->money('MAD', locale: 'fr')->sortable(),
                TextColumn::make('ville')->label('Ville')->toggleable(),
                TextColumn::make('statut')->label('Statut')->badge()
                    ->color(fn ($state) => static::couleurStatut($state))
                    ->formatStateUsing(fn ($state) => static::libellesStatut()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('date_modification')->label('Dernière modification')->dateTime('d/m/Y H:i')->sortable()
                    ->placeholder('—'),
            ])
            ->filters([
                SelectFilter::make('statut')->label('Statut')->options(static::libellesStatut())->default('en_moderation'),
                SelectFilter::make('id_categorie')->label('Catégorie')->relationship('categorie', 'nom'),
            ])
            ->recordActions([
                ViewAction::make()->label('Examiner'),
                static::actionPublier(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListAnnonces::route('/'),
            'view' => ViewAnnonce::route('/{record}'),
        ];
    }
}
