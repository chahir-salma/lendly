# Cahier des charges : Lendly, plateforme de mise en relation (louer, prêter ou emprunter des articles)

Version MVP (lancement rapide) : valider le marché avec un socle fonctionnel complet.

## Résumé

| Élément | Description |
|---|---|
| Périmètre | Site web utilisateur + API + back-office web d'administration + landing page (socle MVP) |
| Accès | Site web accessible depuis un navigateur, via un lien, sur mobile comme sur ordinateur |
| Livraison | Site web + API + back-office + landing page, mis en production |

Points forts inclus :

- Création d'annonces, recherche filtrée et réservation
- Messagerie in-app et notifications (in-app et e-mail)
- Paiement sécurisé (intégration standard)
- KYC manuel (upload CIN et selfie, validation par un administrateur)
- Wallet simple (solde et historique)

## Contexte et objectifs

Plateforme de mise en relation entre des utilisateurs souhaitant louer, prêter ou emprunter des articles. Elle comprend un site web accessible par navigateur, une landing page vitrine et un back-office web d'administration.

## Périmètre fonctionnel

### Site web utilisateur

- Inscription, connexion et gestion du profil utilisateur, compte particulier ou professionnel (avec secteur d'activité)
- Un même compte prête et emprunte : le rôle se choisit à l'usage via les actions « Je prête » / « J'emprunte », il n'est pas figé à l'inscription
- Création et gestion des annonces (photos, description, prix, localisation)
- Recherche avec filtres (catégories, secteur d'activité du professionnel, localisation et distance, disponibilité)
- Messagerie entre utilisateurs
- Système de réservation et gestion de la disponibilité ; le propriétaire a 24 h pour répondre à une demande, sinon elle expire
- Notifications (in-app et e-mail)
- Avis et évaluations après transaction
- Paiement sécurisé (intégration d'un prestataire)
- Tableau de bord utilisateur et historique des interactions
- Support utilisateur (FAQ et formulaire ou ticket simplifié)
- Wallet utilisateur (solde et historique)
- Badges utilisateur (selon règles définies)

### Back-office web (administration)

- Gestion des utilisateurs (statuts, blocage, réinitialisation)
- Vérification d'identité (CIN et selfie) et statut de validation
- Gestion et modération des annonces
- Tableau de bord et statistiques d'activité
- Gestion des litiges (création, suivi, clôture)
- Gestion des flux de paiements (transactions, commissions, exports)
- Gestion des codes QR (génération, association, suivi)

### Landing page

- Présentation, fonctionnalités, FAQ, contact
- Pages légales (CGU, politique de confidentialité) si contenus fournis

## Livrables techniques

- Site web responsive (mobile-first) développé avec React
- API backend REST (Laravel), base de données MySQL et stockage des médias (photos) sur S3
- Back-office web sécurisé (rôles, permissions, journalisation des actions)
- Notifications in-app et e-mails transactionnels
- Module de messagerie in-app en temps réel
- Vérification d'identité (KYC) manuelle (contrôle admin)
- Paiement sécurisé : intégration standard (paiement en ligne et webhooks)
- QR codes : génération et gestion côté back-office (scan via la caméra du navigateur en option)
- Mise en ligne en production (nom de domaine, HTTPS)
- Documentation courte : installation, paramètres, comptes d'accès, check-list de recette

## Sécurité et conformité

- Accès sécurisé (HTTPS), gestion des sessions et protections anti-abus
- Sécurisation des endpoints API (authentification et contrôle d'accès)
- Traçabilité (logs d'administration) et gestion des permissions
- Documents KYC stockés dans un espace privé, accessibles uniquement aux administrateurs
- Sauvegardes et bonnes pratiques de stockage des fichiers

## Planning et jalons (indicatif)

| Phase | Contenu |
|---|---|
| Cadrage | Ateliers, user flows, règles de réservation et de paiement, backlog |
| UX/UI | Maquettes du site web, du back-office et de la landing page |
| Développement | Backend/API, back-office, site web (écrans et intégrations) |
| Paiement et stabilisation | Paiement, wallet simple, notifications, tests |
| Recette et livraison | Recette, correctifs, mise en ligne |

## Coûts récurrents et services tiers

- Hébergement de l'API et de la base de données (VPS ou cloud)
- Nom de domaine et certificat HTTPS
- Stockage des photos (S3 ou équivalent)
- Frais de passerelle de paiement (commissions)
- Services e-mail et SMS (si OTP)

## Options possibles

- Scan de QR code via la caméra du navigateur
- OTP SMS à l'inscription et à la connexion
- Module litiges avancé (pièces jointes, workflows)

## Exclusions

- KYC automatisé via un fournisseur (Onfido, Sumsub ou équivalent)
- Règles complexes de paiement (split avancé, pré-autorisation de caution, remboursements partiels complexes)

## Recette et mise en production

- Une phase de recette est réalisée sur un environnement de préproduction
- Les correctifs (bugs) sont inclus pendant la recette, selon le périmètre convenu
- La mise en production intervient après validation écrite de la recette
