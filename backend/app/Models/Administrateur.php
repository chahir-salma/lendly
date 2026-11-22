<?php

namespace App\Models;

use App\Enums\PermissionAdmin;
use App\Enums\RoleAdmin;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthentication;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthenticationRecovery;
use Filament\Models\Contracts\FilamentUser;
use Filament\Models\Contracts\HasName;
use Filament\Panel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;

/**
 * Compte du back-office, separe des utilisateurs du site (guard "admin",
 * acces /admin uniquement). Double authentification obligatoire.
 */
class Administrateur extends Authenticatable implements FilamentUser, HasAppAuthentication, HasAppAuthenticationRecovery, HasName
{
    protected $table = 'administrateur';

    protected $primaryKey = 'id_admin';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'email',
        'mot_de_passe',
        'actif',
        'id_role',
    ];

    protected $hidden = [
        'mot_de_passe',
        'remember_token',
        'app_authentication_secret',
        'app_authentication_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'actif' => 'boolean',
            'date_creation' => 'datetime',
            'mot_de_passe' => 'hashed',
            'app_authentication_secret' => 'encrypted',
            'app_authentication_recovery_codes' => 'encrypted:array',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'id_role', 'id_role');
    }

    public function roleAdmin(): ?RoleAdmin
    {
        return RoleAdmin::tryFrom((string) $this->role?->nom);
    }

    public function aLaPermission(PermissionAdmin $permission): bool
    {
        return $this->actif && in_array($permission, $this->roleAdmin()?->permissions() ?? [], true);
    }

    /** Seuls les comptes actifs, avec un role connu, accedent au back-office. */
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->actif && $this->roleAdmin() !== null;
    }

    public function getFilamentName(): string
    {
        return $this->nom;
    }

    public function getAuthPassword(): string
    {
        return $this->mot_de_passe;
    }

    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    public function getAppAuthenticationSecret(): ?string
    {
        return $this->app_authentication_secret;
    }

    public function saveAppAuthenticationSecret(#[\SensitiveParameter] ?string $secret): void
    {
        $this->app_authentication_secret = $secret;
        $this->save();
    }

    public function getAppAuthenticationHolderName(): string
    {
        return $this->email;
    }

    public function getAppAuthenticationRecoveryCodes(): ?array
    {
        return $this->app_authentication_recovery_codes;
    }

    public function saveAppAuthenticationRecoveryCodes(#[\SensitiveParameter] ?array $codes): void
    {
        $this->app_authentication_recovery_codes = $codes;
        $this->save();
    }
}
