<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Le frontend (SPA React) et l'API Laravel tournent sur des ports
    | différents en local (localhost:5173 et localhost:8000) : ce sont deux
    | origines distinctes du point de vue du navigateur. On autorise
    | explicitement l'origine du front, avec les cookies (Sanctum SPA).
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:5173')],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
