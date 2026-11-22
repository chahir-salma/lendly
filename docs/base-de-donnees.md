# Base de données : règles de gestion, associations et MLD

Source de vérité pour les migrations, les modèles Eloquent et les relations. SGBD : MySQL 8. Notation : **clé primaire** en gras, `#clé_étrangère` précédée d'un dièse.

## Règles de gestion

1. Un utilisateur a un seul compte (e-mail unique) et un seul wallet, créé à l'inscription.
2. Un utilisateur peut publier plusieurs annonces (propriétaire) et réserver les annonces des autres (emprunteur). Ce rôle n'est pas stocké : il se choisit à l'usage, via les actions « Je prête » / « J'emprunte » de l'interface. Dans le code, on parle de propriétaire et d'emprunteur (dans l'interface : offreur et demandeur).
3. Le type de compte (particulier ou professionnel) est indépendant du rôle. Un professionnel a un et un seul secteur d'activité (BTP, événementiel…) ; un particulier n'en a pas. Le secteur sert de filtre de recherche, en plus de la catégorie de l'annonce.
4. Les catégories et les secteurs d'activité sont des données gérées depuis le back-office, jamais codées en dur.
5. Une annonce appartient à un seul propriétaire et à une seule catégorie. Elle a une ou plusieurs photos (dont une principale) et des plages de disponibilité.
6. Lendly est une plateforme de location payante : chaque annonce a un prix par jour, fixé par le propriétaire, obligatoire et strictement supérieur à 0. Il n'y a pas de prêt gratuit. Dans l'interface, « Je prête » signifie mettre son objet en location et « J'emprunte » le louer. Toute réservation acceptée donne lieu à un paiement et à une commission. Seule la ville (et une carte de la zone) est publique : l'adresse exacte est communiquée à l'emprunteur après acceptation.
7. Une annonce n'est visible publiquement qu'après modération par un administrateur (statut publiée). Toute modification d'une annonce publiée ou refusée, y compris l'ajout, la suppression ou le changement de photo principale, la repasse en modération, comme une nouvelle annonce (pas de distinction entre petite et grosse modification).
8. Une réservation lie un emprunteur à une annonce sur une période comprise dans une plage de disponibilité, sans chevaucher une autre réservation acceptée. Un propriétaire ne peut pas réserver sa propre annonce.
9. Le propriétaire a 24 h (paramètre `delai_reponse_heures`, figé dans la demande) après la création d'une demande de réservation pour l'accepter ou la refuser. Sans réponse dans ce délai, la demande passe au statut expirée : ce n'est pas un refus. L'emprunteur est notifié et peut refaire une demande. Une demande ne peut plus être acceptée une fois son délai dépassé (elle passe alors en expirée) ni si sa date de début est passée. Quand le propriétaire accepte une demande, les autres demandes en attente qui chevauchent les mêmes dates sont refusées automatiquement et leurs emprunteurs sont notifiés.
10. Annulation : tant que le propriétaire n'a pas accepté, l'emprunteur peut annuler gratuitement, et le propriétaire ne peut que refuser (pas d'« annulation » de sa part). Après acceptation, l'emprunteur peut encore annuler : plus de 24 h avant la remise (paramètre `delai_annulation_heures`, figé dans la réservation), il est remboursé automatiquement ; à moins de 24 h, il n'y a pas de remboursement automatique et la réservation part en litige (traité manuellement par un administrateur pour le MVP). Le seuil se compte à partir de minuit (00:00) le jour de la date de remise (date_debut) : l'annulation est remboursée si elle intervient avant la veille à 00:00. L'heure exacte du rendez-vous se négocie dans la messagerie et n'est pas stockée. Une annulation par le propriétaire après acceptation part elle aussi en litige. Le litige est créé automatiquement (statut ouvert, demandeur = l'auteur de l'annulation) et l'autre partie est notifiée. Seules les réservations en attente ou acceptées peuvent être annulées. Le remboursement automatique (annulation par l'emprunteur d'une réservation acceptée, sans litige) est exécuté à l'étape 6.
11. Le prix total est égal au prix par jour multiplié par le nombre de jours. La commission de la plateforme est prélevée sur le propriétaire : l'emprunteur paie le prix total, le propriétaire perçoit le prix total moins la commission. Le taux (15 %, valeur **provisoire** à confirmer avec le client) est lu dans la table `parametre`. La commission est calculée et figée dans la réservation **au moment de l'acceptation** ; avant, la demande n'affiche qu'une estimation. **Offre de lancement** : les N premières réservations de chaque propriétaire sont sans commission (N = paramètre `reservations_sans_commission`, 10 au lancement) ; le propriétaire perçoit alors 100 % (« Commission offerte »). Comptent dans ce quota les réservations acceptées, payées, en cours ou terminées ; une demande refusée, expirée ou annulée ne le consomme pas. Les acceptations d'un même propriétaire sont traitées l'une après l'autre, pour que des demandes simultanées ne dépassent pas le quota.
12. Une réservation peut avoir plusieurs tentatives de paiement. Le résultat est confirmé par le prestataire de paiement (webhook).
13. Le wallet est un registre interne : un solde et un historique de mouvements (crédit ou débit). Chaque mouvement garde le solde après opération et peut référencer une réservation.
14. Aucun échange avant vérification : tant que son statut de vérification n'est pas « vérifié », un utilisateur ne peut ni prêter (publier une annonce) ni emprunter (demander une réservation). Pour la vérification d'identité, l'utilisateur envoie sa CIN (recto et verso) et un selfie ; son statut passe de non vérifié à en attente. Un administrateur vérifie le dossier ou le déclare à compléter (avec un motif : pièces manquantes ou illisibles). Il n'y a pas de refus définitif : un dossier à compléter peut être déposé à nouveau et repasse en attente.
15. Une conversation relie un utilisateur intéressé au propriétaire d'une annonce. Il n'en existe qu'une par couple (annonce, utilisateur), et elle contient les messages.
16. Un avis (note de 1 à 5) n'est possible qu'après une réservation terminée. Chaque participant en laisse au plus un par réservation, à l'autre participant.
17. Un litige concerne une réservation. Il est ouvert par un participant et pris en charge par un administrateur.
18. Un badge est attribué à un utilisateur selon une règle définie. On garde la date d'obtention.
19. Un code QR est généré par un administrateur puis associé à une annonce : une annonce a au plus un code QR, et un code QR est associé à au plus une annonce.
20. Un administrateur a un seul rôle, qui définit ses permissions. Ses actions sensibles sont journalisées, y compris la consultation des documents KYC.
21. Un ticket de support est créé par un utilisateur et traité par un administrateur. Chaque utilisateur reçoit ses propres notifications.

## Associations et cardinalités (MCD)

| Association | Entité A | Card. A | Entité B | Card. B |
|---|---|---|---|---|
| SOUMETTRE | UTILISATEUR | 0,n | VERIFICATION_KYC | 1,1 |
| VERIFIER | ADMINISTRATEUR | 0,n | VERIFICATION_KYC | 0,1 |
| AVOIR_ROLE | ROLE | 0,n | ADMINISTRATEUR | 1,1 |
| OBTENIR (date_obtention) | UTILISATEUR | 0,n | BADGE | 0,n |
| JOURNALISER | ADMINISTRATEUR | 0,n | JOURNAL_ADMIN | 1,1 |
| EXERCER | SECTEUR_ACTIVITE | 0,n | UTILISATEUR | 0,1 |
| PUBLIER | UTILISATEUR | 0,n | ANNONCE | 1,1 |
| CLASSER | CATEGORIE | 0,n | ANNONCE | 1,1 |
| ILLUSTRER | ANNONCE | 0,n | PHOTO | 1,1 |
| DEFINIR | ANNONCE | 0,n | DISPONIBILITE | 1,1 |
| EFFECTUER | UTILISATEUR | 0,n | RESERVATION | 1,1 |
| PORTER_SUR | ANNONCE | 0,n | RESERVATION | 1,1 |
| ASSOCIER | ANNONCE | 0,1 | CODE_QR | 0,1 |
| GENERER | ADMINISTRATEUR | 0,n | CODE_QR | 1,1 |
| REGLER | RESERVATION | 0,n | PAIEMENT | 1,1 |
| DETENIR | UTILISATEUR | 1,1 | WALLET | 1,1 |
| ENREGISTRER | WALLET | 0,n | MOUVEMENT_WALLET | 1,1 |
| ORIGINE | RESERVATION | 0,n | MOUVEMENT_WALLET | 0,1 |
| INITIER | UTILISATEUR | 0,n | CONVERSATION | 1,1 |
| A_PROPOS_DE | ANNONCE | 0,n | CONVERSATION | 1,1 |
| CONTENIR | CONVERSATION | 0,n | MESSAGE | 1,1 |
| ECRIRE | UTILISATEUR | 0,n | MESSAGE | 1,1 |
| RECEVOIR | UTILISATEUR | 0,n | NOTIFICATION | 1,1 |
| REDIGER | UTILISATEUR | 0,n | AVIS | 1,1 |
| ETRE_NOTE | UTILISATEUR | 0,n | AVIS | 1,1 |
| EVALUER | RESERVATION | 0,2 | AVIS | 1,1 |
| CONCERNER | RESERVATION | 0,n | LITIGE | 1,1 |
| OUVRIR | UTILISATEUR | 0,n | LITIGE | 1,1 |
| TRAITER | ADMINISTRATEUR | 0,n | LITIGE | 0,1 |
| CREER_TICKET | UTILISATEUR | 0,n | TICKET_SUPPORT | 1,1 |
| REPONDRE | ADMINISTRATEUR | 0,n | TICKET_SUPPORT | 0,1 |

Lecture : la cardinalité écrite à côté d'une entité dit combien d'occurrences de l'autre entité lui sont liées.

## MLD : 24 tables

### Comptes, vérification et administration

- `utilisateur` ( **id_utilisateur**, nom, prenom, email, telephone, mot_de_passe, photo_profil, ville, type_compte, statut_compte, statut_kyc, date_inscription, #id_secteur (nullable) → secteur_activite )
  - email UNIQUE. type_compte : particulier (par défaut), professionnel. id_secteur obligatoire si professionnel, NULL si particulier. statut_compte : actif, bloque, en_attente. statut_kyc : non_verifie (état initial), en_attente, verifie, a_completer.
- `secteur_activite` ( **id_secteur**, nom, slug )
  - slug UNIQUE. Géré depuis le back-office. Liste provisoire : BTP, Événementiel, Beauté & bien-être, Jardinage & extérieur, Restauration, Autre.
- `verification_kyc` ( **id_kyc**, chemin_cin_recto, chemin_cin_verso, chemin_selfie, chemin_justificatif_activite, statut, motif_a_completer, pieces_a_completer, date_soumission, date_decision, #id_utilisateur → utilisateur, #id_admin (nullable) → administrateur )
  - Fichiers dans l'espace S3 privé. statut : en_attente, verifie, a_completer (mêmes valeurs que utilisateur.statut_kyc ; non_verifie ne s'applique qu'à l'utilisateur). Un nouveau dépôt crée une nouvelle ligne en_attente. chemin_justificatif_activite : ICE ou registre de commerce, obligatoire pour un professionnel. pieces_a_completer (JSON, posé par l'administrateur) : pièces à renvoyer ; les autres sont reprises du dossier précédent. Formats : JPG, PNG, WEBP (PDF accepté pour le justificatif), 5 Mo maximum. Fichiers sur un disque privé (KYC_DISK), jamais d'URL ni de chemin renvoyé par l'API. id_admin reste NULL tant que non traité.
- `badge` ( **id_badge**, nom, description, icone, regle )
  - regle : code de la règle d'attribution (ex. 10_locations).
- `utilisateur_badge` ( **#id_utilisateur**, **#id_badge**, date_obtention )
  - Table issue de l'association OBTENIR (n-n). Clé primaire composée.
- `role` ( **id_role**, nom, description )
  - nom UNIQUE (ex. super_admin, moderateur, support).
- `administrateur` ( **id_admin**, nom, email, mot_de_passe, remember_token, app_authentication_secret, app_authentication_recovery_codes, actif, date_creation, #id_role → role )
  - email UNIQUE. Compte séparé des utilisateurs (accès /admin uniquement). Double authentification par application obligatoire ; secret et codes de secours chiffrés. Un compte se désactive (actif = faux), il ne se supprime pas. Rôles : super_admin (tout), moderateur (annonces, vérification d'identité, catégories et secteurs), support (utilisateurs : consultation, blocage).
- `journal_admin` ( **id_journal**, action, cible_type, cible_id, details, adresse_ip, date_action, #id_admin → administrateur )
  - Traçabilité des actions d'administration (y compris consultation des documents KYC). action : code (utilisateur.bloque, kyc.piece_consultee, kyc.valide, kyc.a_completer, annonce.publiee, annonce.refusee, annonce.retiree, categorie.*, secteur.*, administrateur.*) ; details : JSON (motif, champs modifiés...).

### Annonces et réservations

- `categorie` ( **id_categorie**, nom, slug, description, icone )
  - slug UNIQUE. Gérée depuis le back-office. Catégories de départ : Outillage, Beauté, Jardinage, Fête, Camping, Autre. description : phrase courte affichée sur l'accueil (nullable). icone : nom d'icône Lucide (ex. wrench).
- `annonce` ( **id_annonce**, titre, description, prix_par_jour, ville, quartier, adresse, latitude, longitude, statut, motif_refus, date_creation, date_modification, #id_proprietaire → utilisateur, #id_categorie → categorie )
  - prix_par_jour > 0 (location payante uniquement). statut : brouillon, en_moderation, publiee, refusee, archivee. Une annonce publiée retirée par l'administration passe en refusee avec motif_refus (le propriétaire peut la corriger). Une annonce supprimée par son propriétaire alors qu'elle a des réservations ou des conversations passe en archivee. Archivage, retrait et blocage du propriétaire refusent automatiquement les demandes en attente (emprunteurs notifiés) ; les réservations acceptées ou en cours continuent. Les annonces d'un compte bloqué sont masquées sans changer de statut. Le blocage annule aussi les demandes en attente envoyées par l'utilisateur (propriétaires notifiés ; annulee_par reste vide : annulation par la plateforme).
  - quartier, adresse, latitude, longitude : facultatifs (les annonces sans position restent valides). Confidentialité : l'API publique ne renvoie que des coordonnées arrondies (grille d'environ 300 m) et des distances arrondies au demi-kilomètre, jamais le quartier ni l'adresse. Position et adresse exactes ne sont renvoyées qu'au propriétaire, et aux deux parties d'une réservation acceptée ou en cours ; à l'acceptation, l'adresse est aussi envoyée comme message système dans la conversation.
- `photo` ( **id_photo**, chemin, chemin_miniature, chemin_moyenne, ordre, est_principale, #id_annonce → annonce )
  - Fichiers dans l'espace public (Cloudflare R2 en production, disque local en développement). chemin_miniature (480 px) et chemin_moyenne (1200 px) sont générés à l'envoi ; NULL si la génération n'a pas été possible (l'original est alors utilisé).
- `disponibilite` ( **id_disponibilite**, date_debut, date_fin, #id_annonce → annonce )
  - Plage pendant laquelle l'article peut être réservé, bornes incluses. date_fin >= date_debut, pas de plage commençant dans le passé. Les plages d'une même annonce ne se chevauchent pas. Une plage contenant une réservation acceptée ou en cours ne peut pas être supprimée. Ajouter ou retirer une plage ne repasse pas l'annonce en modération (ce n'est pas son contenu).
- `code_qr` ( **id_qr**, code, statut, date_generation, date_association, #id_annonce (nullable, unique) → annonce, #id_admin → administrateur )
  - code UNIQUE. statut : genere, associe, desactive. id_annonce UNIQUE et NULL tant que non associé.
- `reservation` ( **id_reservation**, date_debut, date_fin, nombre_jours, prix_total, taux_commission, montant_commission, statut, date_creation, date_limite_reponse, delai_annulation_heures, date_reponse, date_annulation, annulee_par, #id_emprunteur → utilisateur, #id_annonce → annonce )
  - statut : en_attente, acceptee, refusee, expiree, annulee, en_cours, terminee. Le propriétaire est celui de l'annonce. date_limite_reponse = date_creation + `delai_reponse_heures` et delai_annulation_heures sont copiés depuis `parametre` à la création. Une demande en_attente sans réponse à date_limite_reponse passe à expiree (tâche planifiée) et l'emprunteur est notifié. Seuil du remboursement automatique = date_debut à 00:00 moins delai_annulation_heures. Une réservation acceptee passe en_cours le jour de date_debut, puis terminee le lendemain de date_fin (tâche planifiée). taux_commission et montant_commission sont une estimation tant que la demande est en_attente, puis figés à l'acceptation (règle 11) : taux copié depuis `parametre`, ou 0 si l'offre de lancement s'applique ; montant_commission = prix_total × taux / 100 (déduit du versement au propriétaire). nombre_jours compte le premier et le dernier jour (du 12 au 13 = 2 jours ; une journée = 1). Une demande ne peut pas commencer dans le passé ; pas de durée maximale autre que la plage. Un emprunteur n'a qu'une demande en attente à la fois par annonce. Les demandes en attente ne bloquent pas le calendrier : seules les réservations acceptées ou en cours le font. date_reponse : acceptation ou refus ; date_annulation et annulee_par (emprunteur, proprietaire) : annulation.

### Paiement et wallet

- `paiement` ( **id_paiement**, montant, statut, reference_passerelle, date_paiement, #id_reservation → reservation )
  - statut : initie, reussi, echoue, rembourse. Mis à jour par les webhooks du prestataire de paiement.
- `wallet` ( **id_wallet**, solde, date_maj, #id_utilisateur (unique) → utilisateur )
  - id_utilisateur UNIQUE (un wallet par utilisateur).
- `mouvement_wallet` ( **id_mouvement**, type, montant, libelle, solde_apres, date_mouvement, #id_wallet → wallet, #id_reservation (nullable) → reservation )
  - type : credit ou debit. id_reservation NULL si le mouvement n'est pas lié à une réservation.

### Messagerie et notifications

- `conversation` ( **id_conversation**, date_creation, #id_initiateur → utilisateur, #id_annonce → annonce )
  - UNIQUE (id_annonce, id_initiateur). L'interlocuteur est le propriétaire de l'annonce.
- `message` ( **id_message**, contenu, date_envoi, lu_le, est_systeme, #id_conversation → conversation, #id_expediteur → utilisateur )
  - lu_le NULL tant que le message n'est pas lu. est_systeme : message automatique de la plateforme (adresse de remise envoyée à l'acceptation), au nom du propriétaire. Envoyer un message exige une identité vérifiée ; seuls les deux participants (initiateur et propriétaire de l'annonce) lisent la conversation. Si des messages restent non lus après `delai_email_message_minutes` (paramètre, 10 min), une seule notification et un seul e-mail les regroupent.
- `notification` ( **id_notification**, type, titre, contenu, lien, lue, date_creation, #id_utilisateur → utilisateur )
  - type : reservation_demandee, reservation_acceptee, reservation_refusee, reservation_expiree, reservation_annulee, litige_ouvert, nouveau_message, identite_validee, dossier_a_completer, annonce_publiee, annonce_refusee, annonce_retiree. lien : page du site vers laquelle renvoie la notification (facultatif). Affichées dans la cloche du site ; certaines partent aussi par e-mail.
  - Affichée dans le site (cloche) et envoyée par e-mail.

### Avis, litiges et support

- `avis` ( **id_avis**, note, commentaire, date_creation, #id_auteur → utilisateur, #id_destinataire → utilisateur, #id_reservation → reservation )
  - note entre 1 et 5. UNIQUE (id_reservation, id_auteur) : au plus un avis par participant et par réservation.
- `litige` ( **id_litige**, motif, description, statut, resolution, date_ouverture, date_cloture, #id_reservation → reservation, #id_demandeur → utilisateur, #id_admin (nullable) → administrateur )
  - statut : ouvert, en_cours, resolu, clos. id_admin NULL tant que non pris en charge.
- `parametre` ( **id_parametre**, cle, valeur, description )
  - cle UNIQUE. Paramètres métier modifiables depuis le back-office, jamais codés en dur. Clés de départ : `taux_commission` = 15 (en %, valeur provisoire) ; `reservations_sans_commission` = 10 (offre de lancement, règle 11) ; `delai_reponse_heures` = 24 (règle 9) ; `delai_annulation_heures` = 24 (règle 10) ; `delai_email_message_minutes` = 10 (e-mail groupé des messages non lus). Gérés par le développeur pour l'instant (pas de page d'administration). Une modification ne s'applique qu'aux réservations futures : les délais sont figés dans chaque réservation à sa création. Les délais sont exposés au site par `GET /api/v1/reglages`.
- `ticket_support` ( **id_ticket**, sujet, message, statut, reponse, date_creation, date_reponse, #id_utilisateur → utilisateur, #id_admin (nullable) → administrateur )
  - statut : ouvert, en_cours, ferme. id_admin NULL tant que non traité.

## Conventions pour l'implémentation

- Les noms de tables et de colonnes ci-dessus sont ceux à utiliser dans les migrations (français, snake_case, singulier).
- Chaque modèle Eloquent définit `$table` et `$primaryKey`, et `$timestamps = false` (les dates sont des colonnes explicites).
- Le modèle `Utilisateur` remplace `User` : e-mail `email`, mot de passe `mot_de_passe` (surcharger `getAuthPassword()`).
- Les statuts sont des enums PHP (backed enums) castés dans les modèles ; les valeurs possibles sont dans les remarques de chaque table.
- Le délai de réponse du propriétaire (24 h) est un paramètre de configuration, pas une constante dans le code.
- Ajouter des index sur toutes les clés étrangères, sur `annonce(statut, id_categorie)` et un index spatial ou (latitude, longitude) pour la recherche par distance.
- Contraintes d'unicité : voir les remarques (UNIQUE) de chaque table.
