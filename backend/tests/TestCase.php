<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * Simule l'origine du frontend SPA : sans ce header, Sanctum ne
     * considere pas les requetes de test comme "stateful" et la session
     * n'est jamais demarree (EnsureFrontendRequestsAreStateful::fromFrontend).
     */
    protected $defaultHeaders = [
        'Referer' => 'http://localhost:5173',
    ];
}
