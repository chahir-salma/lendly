<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;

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

    protected function setUp(): void
    {
        parent::setUp();

        // Les tests tournent sur SQLite (rapide, en memoire) alors que la
        // prod est MySQL : on enregistre les fonctions trigonometriques
        // utilisees par la recherche par distance (Haversine), absentes de
        // SQLite nativement, pour que le meme SQL fonctionne dans les deux.
        if (DB::connection()->getDriverName() === 'sqlite') {
            $pdo = DB::connection()->getPdo();
            $pdo->sqliteCreateFunction('acos', 'acos', 1);
            $pdo->sqliteCreateFunction('cos', 'cos', 1);
            $pdo->sqliteCreateFunction('sin', 'sin', 1);
            $pdo->sqliteCreateFunction('radians', fn (float $degres) => deg2rad($degres), 1);
        }
    }
}
