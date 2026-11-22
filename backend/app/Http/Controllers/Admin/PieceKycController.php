<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PermissionAdmin;
use App\Enums\PieceKyc;
use App\Http\Controllers\Controller;
use App\Models\Administrateur;
use App\Models\VerificationKyc;
use App\Services\Admin\VerificationKycAdminService;
use Symfony\Component\HttpFoundation\Response;

/**
 * Consultation d'une piece d'identite par un administrateur : URL signee
 * et temporaire, session administrateur avec double authentification, et
 * permission kyc.consulter. Chaque consultation est journalisee.
 */
class PieceKycController extends Controller
{
    public function __invoke(VerificationKycAdminService $service, VerificationKyc $dossier, string $piece): Response
    {
        $administrateur = auth('admin')->user();

        abort_unless(
            $administrateur instanceof Administrateur
                && filled($administrateur->getAppAuthenticationSecret())
                && $administrateur->aLaPermission(PermissionAdmin::KycConsulter),
            403,
        );

        return $service->servirPiece($dossier, PieceKyc::tryFrom($piece) ?? abort(404));
    }
}
