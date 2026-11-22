<?php

namespace App\Filament\Resources\VerificationsKyc;

use App\Enums\PermissionAdmin;
use App\Enums\PieceKyc;
use App\Enums\StatutKyc;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Resources\Utilisateurs\UtilisateurResource;
use App\Filament\Resources\VerificationsKyc\Pages\ListVerificationsKyc;
use App\Filament\Resources\VerificationsKyc\Pages\ViewVerificationKyc;
use App\Models\Administrateur;
use App\Models\VerificationKyc;
use App\Services\Admin\VerificationKycAdminService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Facades\Filament;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

/** Dossiers de verification d'identite : consultation et decision. */
class VerificationKycResource extends Resource
{
    use AutorisationParPermission;

    protected static ?string $model = VerificationKyc::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedIdentification;

    protected static string|UnitEnum|null $navigationGroup = 'Membres';

    protected static ?string $modelLabel = 'dossier de vérification';

    protected static ?string $pluralModelLabel = 'vérifications d’identité';

    protected static ?string $navigationLabel = 'Vérifications d’identité';

    protected static ?string $slug = 'verifications';

    protected static ?int $navigationSort = 20;

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::KycConsulter;
    }

    protected static function actionsInterdites(): array
    {
        return ['create', 'update', 'delete', 'deleteAny', 'forceDelete', 'forceDeleteAny', 'replicate'];
    }

    public static function getNavigationBadge(): ?string
    {
        $nombre = VerificationKyc::where('statut', StatutKyc::EnAttente->value)->count();

        return $nombre > 0 ? (string) $nombre : null;
    }

    /** @return array<string, string> */
    public static function libellesStatut(): array
    {
        return ['en_attente' => 'En attente', 'verifie' => 'Validé', 'a_completer' => 'À compléter'];
    }

    private static function valeur(mixed $etat): string
    {
        return $etat instanceof BackedEnum ? (string) $etat->value : (string) $etat;
    }

    /** Couleurs de statut communes au back-office (attente, valide, a completer). */
    public static function couleurStatut(mixed $etat): string
    {
        return match (static::valeur($etat)) {
            'verifie' => 'success',
            'a_completer' => 'warning',
            default => 'info',
        };
    }

    public static function peutDecider(VerificationKyc $dossier): bool
    {
        $administrateur = Filament::auth()->user();

        return $dossier->statut === StatutKyc::EnAttente
            && $administrateur instanceof Administrateur
            && $administrateur->aLaPermission(PermissionAdmin::KycDecider);
    }

    public static function actionValider(): Action
    {
        return Action::make('valider')
            ->label('Valider l’identité')
            ->icon(Heroicon::OutlinedCheckBadge)
            ->color('success')
            ->visible(fn (VerificationKyc $record) => static::peutDecider($record))
            ->requiresConfirmation()
            ->modalDescription('L’utilisateur pourra prêter et emprunter. Il reçoit une notification et un e-mail.')
            ->action(function (VerificationKyc $record) {
                app(VerificationKycAdminService::class)->valider($record);
                Notification::make()->success()->title('Identité validée')->send();
            });
    }

    public static function actionDemanderComplements(): Action
    {
        return Action::make('demanderComplements')
            ->label('Demander à compléter')
            ->icon(Heroicon::OutlinedArrowUturnLeft)
            ->color('warning')
            ->visible(fn (VerificationKyc $record) => static::peutDecider($record))
            ->modalDescription('L’utilisateur reçoit le motif et la liste des pièces à renvoyer (notification et e-mail).')
            ->schema(fn (VerificationKyc $record) => [
                Textarea::make('motif')->label('Motif (envoyé à l’utilisateur)')->required()->maxLength(1000)->rows(3),
                CheckboxList::make('pieces')->label('Pièces à renvoyer')->required()
                    ->options(collect(PieceKyc::exigees($record->utilisateur->type_compte))
                        ->mapWithKeys(fn (PieceKyc $piece) => [$piece->value => $piece->libelle()])
                        ->all()),
            ])
            ->action(function (VerificationKyc $record, array $data) {
                app(VerificationKycAdminService::class)->demanderComplements($record, $data['motif'], $data['pieces']);
                Notification::make()->success()->title('Demande de compléments envoyée')->send();
            });
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Utilisateur')->columns(3)->schema([
                TextEntry::make('utilisateur.prenom')->label('Prénom'),
                TextEntry::make('utilisateur.nom')->label('Nom'),
                TextEntry::make('utilisateur.email')->label('E-mail')
                    ->url(fn (VerificationKyc $record) => UtilisateurResource::canViewAny() ? UtilisateurResource::getUrl('view', ['record' => $record->id_utilisateur]) : null),
                TextEntry::make('utilisateur.type_compte')->label('Type de compte')
                    ->formatStateUsing(fn ($state) => UtilisateurResource::libellesTypeCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('date_soumission')->label('Déposé le')->dateTime('d/m/Y H:i'),
                TextEntry::make('statut')->label('Statut')->badge()
                    ->color(fn ($state) => static::couleurStatut($state))
                    ->formatStateUsing(fn ($state) => static::libellesStatut()[static::valeur($state)] ?? static::valeur($state)),
                TextEntry::make('motif_a_completer')->label('Motif de la demande de compléments')->columnSpanFull()
                    ->visible(fn (VerificationKyc $record) => filled($record->motif_a_completer)),
                TextEntry::make('admin.nom')->label('Traité par')->placeholder('—'),
                TextEntry::make('date_decision')->label('Décision le')->dateTime('d/m/Y H:i')->placeholder('—'),
            ]),
            Section::make('Pièces')
                ->description('Chaque affichage d’une pièce est inscrit au journal. Liens valables '.VerificationKycAdminService::DUREE_URL_MINUTES.' minutes.')
                ->schema(fn (VerificationKyc $record) => [
                    Grid::make(['default' => 1, 'md' => 2])->schema(array_map(
                        fn (PieceKyc $piece) => static::entreePiece($record, $piece),
                        app(VerificationKycAdminService::class)->piecesDeposees($record),
                    )),
                ]),
        ]);
    }

    private static function entreePiece(VerificationKyc $dossier, PieceKyc $piece): ImageEntry|TextEntry
    {
        $url = app(VerificationKycAdminService::class)->urlPiece($dossier, $piece);
        $estPdf = str_ends_with(strtolower((string) $dossier->{$piece->colonne()}), '.pdf');

        if ($estPdf) {
            return TextEntry::make('piece_'.$piece->value)->label($piece->libelle())
                ->state('Ouvrir le document (PDF)')->url($url, shouldOpenInNewTab: true)->color('primary');
        }

        return ImageEntry::make('piece_'.$piece->value)->label($piece->libelle())
            ->state($url)->imageHeight(260)->url($url, shouldOpenInNewTab: true)
            ->extraImgAttributes(['alt' => $piece->libelle(), 'style' => 'object-fit: contain; max-width: 100%;']);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with(['utilisateur', 'admin']))
            ->defaultSort('date_soumission', 'asc')
            ->columns([
                TextColumn::make('utilisateur.prenom')->label('Prénom')->searchable(),
                TextColumn::make('utilisateur.nom')->label('Nom')->searchable(),
                TextColumn::make('utilisateur.email')->label('E-mail')->searchable(),
                TextColumn::make('utilisateur.type_compte')->label('Type')
                    ->formatStateUsing(fn ($state) => UtilisateurResource::libellesTypeCompte()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('statut')->label('Statut')->badge()
                    ->color(fn ($state) => static::couleurStatut($state))
                    ->formatStateUsing(fn ($state) => static::libellesStatut()[static::valeur($state)] ?? static::valeur($state)),
                TextColumn::make('date_soumission')->label('Déposé le')->dateTime('d/m/Y H:i')->sortable(),
                TextColumn::make('admin.nom')->label('Traité par')->placeholder('—')->toggleable(),
            ])
            ->filters([
                SelectFilter::make('statut')->label('Statut')->options(static::libellesStatut())->default('en_attente'),
            ])
            ->recordActions([
                ViewAction::make()->label('Examiner'),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListVerificationsKyc::route('/'),
            'view' => ViewVerificationKyc::route('/{record}'),
        ];
    }
}
