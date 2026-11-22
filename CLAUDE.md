# Lendly : plateforme de location, prêt et emprunt d'articles

Site web de mise en relation entre particuliers et professionnels (louer, prêter, emprunter des articles), avec un back-office d'administration.
Accès par navigateur uniquement (pas d'application installable). Nom commercial : **Lendly**.

Ce fichier est lu automatiquement au début de chaque session. La documentation détaillée est dans `docs/` : la lire avant de coder.

## Documentation à lire

- `docs/cahier-des-charges.md` : périmètre fonctionnel du MVP, livrables, sécurité, planning
- `docs/base-de-donnees.md` : règles de gestion, associations (MCD) et MLD de 24 tables. **Source de vérité pour la base de données**

## Manière de travailler

- Conversation et messages de commit en français.
- Toujours proposer un plan court avant de toucher au code, puis attendre mon accord.
- Une étape de la feuille de route à la fois, un commit par changement cohérent.
- Ne jamais inventer une règle métier : si une information manque, poser la question (voir « Décisions ouvertes »).
- Écrire des tests pour la logique métier (réservation, paiement, commission, wallet, avis).
- Ne jamais écrire de secrets dans le dépôt (clés S3, prestataire de paiement, etc.) : variables d'environnement et `.env.example`.

## Stack

- **Backend** (`backend/`) : Laravel (dernière version stable), API REST versionnée (`/api/v1`), Sanctum, MySQL 8, Redis (cache, files d'attente), Laravel Reverb (messagerie en temps réel)
- **Back-office** `/admin` : Filament 5, dans le projet Laravel, sur un guard séparé `admin` (table `administrateur`), double authentification obligatoire. Rôles `super_admin`, `moderateur`, `support` ; permissions dans `App\Enums\RoleAdmin` ; actions sensibles journalisées via `App\Services\JournalAdminService`. Extension PHP `intl` requise
- **Frontend** (`frontend/`) : React + Vite + TypeScript, projet séparé, mobile-first et responsive, consomme l'API. Appels API centralisés dans un module dédié
- **Fichiers** : Cloudflare R2 (driver S3 de Laravel). Bucket public pour les photos (disque choisi par `PHOTOS_DISK` : `public` en local, `r2` en production ; accès via `App\Support\Stockage`), bucket **privé** pour les documents KYC (disque `KYC_DISK` : `kyc` en local, `r2_kyc` en production ; accès via `App\Support\StockageKyc`, consultation admin par URL signée journalisée)
- L'API est conçue pour qu'un client mobile puisse s'y brancher plus tard : aucune logique métier dans les contrôleurs ni dans le front

## Design

Il n'y a pas de maquettes : je décris le design écran par écran pendant le développement. Ne rien inventer au-delà de la charte ci-dessous : demander. Couleurs, polices, rayons et espacements sont centralisés dans le thème Tailwind (`@theme` dans `frontend/src/index.css`). Interface en français, mobile-first, cibles tactiles d'au moins 44 px.

Charte Lendly :

- **Navy `#1E3A5F`** : couleur principale (texte, liens, icônes, fonds foncés), tokens `primary`, `ink` et `navy`
- **Corail `#F26A3D`** : accent uniquement. Token `accent` pour les touches décoratives sans texte ; token `cta` (`#C94A1F`, contraste AA avec le blanc) pour les boutons principaux
- **Polices** : Baloo 2 pour le logo et les titres (`font-display`), Plus Jakarta Sans pour le corps de texte
- **Logo** : `frontend/src/components/Logo.tsx` (icône + « lendly » en code). Sources dans `frontend/src/assets/brand/` (icône navy et blanche)

## Structure du dépôt

```
/                  racine du dépôt Git
├── CLAUDE.md
├── docs/          documentation (cahier des charges, base de données)
├── backend/       projet Laravel (API + back-office Filament)
└── frontend/      projet React (site utilisateur et landing page)
```

Chaque dossier a ses propres dépendances (`composer` dans `backend/`, `npm` dans `frontend/`). Les commandes se lancent depuis le dossier concerné.

## Conventions

- **Base de données** : suivre exactement les noms du MLD (`docs/base-de-donnees.md`) : français, snake_case, singulier. Modèles Eloquent nommés comme les entités (`Utilisateur`, `Annonce`, `Reservation`...), avec `$table`, `$primaryKey` et `$timestamps = false`.
- **Laravel** : contrôleurs fins ; la logique métier vit dans des classes `Actions` ou `Services` ; validation dans des `FormRequest` ; réponses via des API Resources ; statuts en enums PHP ; autorisations via des Policies.
- **React** : TypeScript, composants fonctionnels et hooks, pas de logique métier dans les composants, gestion des erreurs et des états de chargement sur chaque appel API, textes d'interface en français.
- **Qualité** : Laravel Pint pour PHP, ESLint et Prettier pour le front. Ne pas commiter du code qui ne passe pas les tests ou le lint.

## Points de sécurité non négociables

- Documents KYC (CIN, selfie) : espace S3 privé, jamais d'URL publique, accès admin uniquement via URL temporaire signée, chaque consultation écrite dans `journal_admin`.
- Webhooks du prestataire de paiement : vérifier la signature, traiter de façon idempotente.
- Authentification : Sanctum en mode SPA (cookies) ; CORS limité au domaine du front ; limitation de débit sur la connexion et l'inscription.
- Toute action d'administration sensible est journalisée.
- Vérifier côté serveur : un propriétaire ne réserve pas sa propre annonce, pas de chevauchement de réservations acceptées, avis seulement après une réservation terminée.

## Feuille de route

1. Cadrage : cahier des charges et base de données (fait)
2. Initialisation et authentification : projets, migrations, inscription (particulier / professionnel), connexion, profil (fait)
3. Annonces : création, modification, photos (R2 + miniatures), catégories, recherche filtrée (catégorie, type, ville, distance, secteur) (fait ; reste à brancher les clés R2 quand le bucket sera créé)
4. Réservation : disponibilités, demande, acceptation ou refus sous 24 h, expiration, annulation (fait)
5. Messagerie temps réel et notifications (site et e-mail) (fait : messagerie, Reverb, cloche, e-mails, adresse et position des annonces)
6. Back-office d'administration (Filament, `/admin`) : rôles et permissions, double authentification, utilisateurs et blocage, vérification d'identité, modération des annonces, catégories et secteurs, journal des actions, tableau de bord (fait)
7. **Paiement, wallet et commissions** (prochaine étape, en attente du choix du prestataire par le client)
8. Avis, badges, litiges, support, codes QR
9. Landing page et pages légales (accueil, Comment ça marche, Notre histoire et Contact faits ; pages légales à faire)
10. Recette, sécurité, mise en production

## Mise en production (à prévoir)

- Extensions PHP requises sur le serveur : `intl` (Filament) et `gd` (miniatures des photos).

## À faire plus tard

- Filtre de recherche par dates de disponibilité : nouvelle fonctionnalité (API et site), sur sa propre branche. En attendant, la barre de recherche ne propose pas de champ dates.

## Options après le MVP

- Notifications push du navigateur, SMS et WhatsApp : pas dans le MVP (pas d'application mobile). Le MVP garde la cloche du site et les e-mails.

## Décisions ouvertes (demander avant de trancher)

- Front : React classique (Vite) ou Next.js, selon l'importance du référencement (SEO) des annonces publiques
- Prestataire de paiement compatible avec le Maroc (CMI, Payzone...)
- Règles réglementaires du wallet (registre interne, sans retrait dans le MVP) et déclaration CNDP (loi 09-08)
- Liste définitive des secteurs d'activité (liste provisoire dans `SecteurActiviteSeeder`, à confirmer avec le client)

## Décisions prises

- **Vérification d'identité** : obligatoire pour prêter **et** pour emprunter (aucun échange avant `statut_kyc = verifie`). Déjà appliquée à la publication d'annonce (`AnnoncePolicy::create`).
- **Commission** : 15 % (valeur **provisoire**), prélevée sur le propriétaire (déduite de son versement), calculée et figée à l'acceptation (estimation avant). Taux stocké dans la table `parametre` (clé `taux_commission`), jamais codé en dur.
- **Offre de lancement** : les 10 premières réservations de chaque propriétaire sont sans commission (paramètre `reservations_sans_commission`). Comptent : acceptée, payée, en cours, terminée ; pas refusée, expirée ni annulée. Logique dans `App\Services\CommissionService`.
- **Annulation** : voir la règle de gestion 10 de `docs/base-de-donnees.md` (gratuite avant acceptation ; après acceptation, litige si moins de 24 h avant la remise ou si c'est le propriétaire qui annule).
- **Location payante uniquement** : pas de prêt gratuit. Prix par jour obligatoire et > 0, fixé par le propriétaire. « Je prête » / « J'emprunte » est le vocabulaire du client (prêter = mettre en location). Toute réservation acceptée donne lieu à un paiement et à une commission (étape 6).
- **Stockage** : Cloudflare R2 plutôt qu'AWS S3.
- **Réglages métier** : dans la table `parametre` (`taux_commission`, `reservations_sans_commission`, `delai_reponse_heures`, `delai_annulation_heures`, `delai_email_message_minutes`), gérés par le développeur, sans page d'administration pour l'instant. Jamais de réglage en dur dans le code. Une modification ne s'applique qu'aux réservations futures (valeurs figées dans la réservation).

## Commandes

Backend (depuis `backend/`) :

- `php artisan serve` : lancer l'API (http://localhost:8000)
- `php artisan migrate` / `php artisan migrate:fresh --seed` : migrations / base de démo complète (comptes de démo vérifiés, mot de passe `Password123` : `proprietaire.demo@lendly.test` et `emprunteur.demo@lendly.test`, avec une demande en attente)
- `php artisan test` : tests ; `vendor/bin/pint` : formatage PHP
- `php artisan admin:creer {email} --role=super_admin` : créer un compte du back-office (`/admin`) ; le mot de passe est demandé au clavier, la double authentification se configure à la première connexion
- `php artisan reservations:actualiser` : expire les demandes sans réponse (24 h) et passe les réservations en cours / terminées selon les dates (planifiée toutes les 5 minutes : en production, cron `* * * * * php artisan schedule:run`)
- `php artisan reverb:start` : serveur temps réel (messagerie, notifications), port 8080 ; variables `REVERB_*` (backend) et `VITE_REVERB_*` (frontend). Sans lui, le site se rabat sur un rafraichissement périodique
- `php artisan queue:work` : traiter la file d'attente (e-mails de notification, diffusion temps réel ; en local `MAIL_MAILER=log` les écrit dans `storage/logs`)
- `php artisan photos:generer-variantes` : générer les miniatures manquantes (extension PHP GD requise)

Frontend (depuis `frontend/`) :

- `npm run dev` : lancer le site (http://localhost:5173)
- `npm run build` : typecheck + build ; `npm run lint` : ESLint ; `npm run format` : Prettier
