# Premier message à envoyer à Claude Code

Ouvre le dossier racine du projet dans VS Code (celui qui contient `backend/`, `frontend/` et `CLAUDE.md`), lance Claude Code en mode plan (il propose avant d'écrire), puis colle ceci :

---

Lis `CLAUDE.md`, puis `docs/cahier-des-charges.md` et `docs/base-de-donnees.md`.

Les projets `backend/` (Laravel) et `frontend/` (React + Vite + TypeScript) sont déjà créés, avec leurs dépendances de base installées.

Ne code rien pour l'instant. Réponds dans cet ordre :

1. Résume en dix lignes ce que tu as compris du projet.
2. Liste les ambiguïtés ou les questions qui bloquent l'étape 2 de la feuille de route (authentification et profil).
3. Propose un plan détaillé pour l'étape 2 : migrations du MLD (22 tables), modèles Eloquent, configuration de l'authentification SPA avec Sanctum (cookies, CORS, domaine local), inscription, connexion, déconnexion, profil, puis les pages correspondantes dans `frontend/`. Découpe-le en petits commits.

Attends mon accord avant de commencer.

---

## Ensuite, pour chaque étape

- Une session par étape : `/clear`, puis redemander de lire `CLAUDE.md`.
- Toujours demander le plan avant le code.
- Après chaque étape : lancer les tests, relire le diff, commiter, puis mettre à jour la section « Commandes » et la feuille de route de `CLAUDE.md` si quelque chose a changé.
- Pour le design : décris l'écran à Claude Code (contenu, comportement, style souhaité) au moment de le construire.
