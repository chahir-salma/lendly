<?php

namespace App\Filament\Resources\JournalAdmins;

use App\Enums\ActionJournal;
use App\Enums\PermissionAdmin;
use App\Filament\Concerns\AutorisationParPermission;
use App\Filament\Resources\JournalAdmins\Pages\ListJournalAdmins;
use App\Models\JournalAdmin;
use BackedEnum;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\DatePicker;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

/** Journal des actions d'administration, en lecture seule. */
class JournalAdminResource extends Resource
{
    use AutorisationParPermission;

    protected static ?string $model = JournalAdmin::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static string|UnitEnum|null $navigationGroup = 'Administration';

    protected static ?string $modelLabel = 'entrée du journal';

    protected static ?string $pluralModelLabel = 'journal des actions';

    protected static ?string $navigationLabel = 'Journal des actions';

    protected static ?int $navigationSort = 20;

    protected static ?string $slug = 'journal';

    protected static function permission(): PermissionAdmin
    {
        return PermissionAdmin::JournalConsulter;
    }

    protected static function actionsInterdites(): array
    {
        return ['create', 'update', 'delete', 'deleteAny', 'forceDelete', 'forceDeleteAny', 'restore', 'restoreAny', 'replicate', 'reorder'];
    }

    public static function libelleAction(?string $action): string
    {
        return ActionJournal::tryFrom((string) $action)?->libelle() ?? (string) $action;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('date_action')->label('Date')->dateTime('d/m/Y H:i:s'),
            TextEntry::make('admin.nom')->label('Administrateur'),
            TextEntry::make('action')->label('Action')->formatStateUsing(fn (?string $state) => static::libelleAction($state)),
            TextEntry::make('cible_type')->label('Cible')->formatStateUsing(fn ($state, JournalAdmin $record) => $state ? "{$state} n°{$record->cible_id}" : '—'),
            TextEntry::make('adresse_ip')->label('Adresse IP'),
            TextEntry::make('details')->label('Détails')->columnSpanFull()
                ->formatStateUsing(fn (?string $state) => $state ? json_encode(json_decode($state, true), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) : '—'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('date_action', 'desc')
            ->columns([
                TextColumn::make('date_action')->label('Date')->dateTime('d/m/Y H:i')->sortable(),
                TextColumn::make('admin.nom')->label('Administrateur')->searchable(),
                TextColumn::make('action')->label('Action')->badge()
                    ->formatStateUsing(fn (?string $state) => static::libelleAction($state)),
                TextColumn::make('cible_type')->label('Cible')
                    ->formatStateUsing(fn ($state, JournalAdmin $record) => $state ? "{$state} n°{$record->cible_id}" : '—'),
                TextColumn::make('details')->label('Détails')->limit(60)->toggleable(),
                TextColumn::make('adresse_ip')->label('Adresse IP')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('action')->label('Action')
                    ->options(collect(ActionJournal::cases())->mapWithKeys(fn (ActionJournal $action) => [$action->value => $action->libelle()])->all()),
                SelectFilter::make('id_admin')->label('Administrateur')->relationship('admin', 'nom'),
                Filter::make('periode')
                    ->schema([
                        DatePicker::make('du')->label('Du'),
                        DatePicker::make('au')->label('Au'),
                    ])
                    // Filament injecte les parametres par leur nom ($query, $data).
                    ->query(fn (Builder $query, array $data) => $query
                        ->when($data['du'] ?? null, fn (Builder $q, $date) => $q->whereDate('date_action', '>=', $date))
                        ->when($data['au'] ?? null, fn (Builder $q, $date) => $q->whereDate('date_action', '<=', $date))),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListJournalAdmins::route('/'),
        ];
    }
}
