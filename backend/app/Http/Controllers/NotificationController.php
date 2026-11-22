<?php

namespace App\Http\Controllers;

use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(private readonly NotificationService $notificationService) {}

    public function index(Request $request): JsonResponse
    {
        return NotificationResource::collection($this->notificationService->lister($request->user()))
            ->additional(['non_lues' => $this->notificationService->nombreNonLues($request->user())])
            ->response();
    }

    public function nonLues(Request $request): JsonResponse
    {
        return response()->json(['non_lues' => $this->notificationService->nombreNonLues($request->user())]);
    }

    public function marquerLue(Notification $notification): JsonResponse
    {
        $this->authorize('update', $notification);

        return (new NotificationResource($this->notificationService->marquerLue($notification)))->response();
    }

    public function toutMarquerLu(Request $request): JsonResponse
    {
        $this->notificationService->marquerToutesLues($request->user());

        return response()->json(['non_lues' => 0]);
    }
}
