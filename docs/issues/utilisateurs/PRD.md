# PRD — Page « Utilisateurs » (gestion des utilisateurs)

## Référence legacy

- Page : `legacy/www/modules/admin/users.php` (menu : Admin → Utilisateurs)
- Tests de référence : `legacy/tests/functional/AdminTest.php` (section « Users Page »)
- Connexion et hash : `legacy/www/lib/auth.php` (`auth_hash_password`, `audit_log`)
- Cible moderne : `modern/src/app/(app)/admin/utilisateurs/page.tsx` (aujourd'hui un `StubPage`)

## Objectif

Permettre à un utilisateur connecté de lister les comptes, en créer, en modifier (nom et mot de passe) et en supprimer. La page moderne reproduit le legacy à l'identique, écran par écran, en suivant les décisions de cadrage du plan de migration.

## Périmètre

**Dans le périmètre**

- Liste des utilisateurs avec : ID, nom d'utilisateur, date de création, dernière connexion, nombre d'écritures créées, actions.
- Création d'un utilisateur.
- Modification du nom d'utilisateur, et du mot de passe si on en saisit un nouveau.
- Suppression, avec les deux interdits du legacy.
- Validation, messages, audit et connexion identiques au legacy.

**Hors périmètre**

- Gestion des rôles : aucun rôle n'existe dans le code legacy (décision de cadrage).
- Amélioration du hash de mot de passe : on garde `md5('legacy' . mot_de_passe)`, pour que la connexion fonctionne avec les comptes créés ici (décision de cadrage : « identique en tous points »).
- Correction des bugs legacy : on reproduit, on consigne dans `docs/issues/bugs-legacy.md`.
- Pages de connexion et de déconnexion : elles ne sont modifiées que pour écrire l'audit `LOGIN` et `LOGOUT` (voir « Connexion et déconnexion »).

## Règles de gestion

### Liste

- Tous les utilisateurs, triés par nom d'utilisateur.
- Le compte connecté porte la mention « (vous) » à côté de son nom.
- **Date de création** : affichée au format du legacy (`format_datetime`).
- **Dernière connexion** : date de la dernière ligne `audit_log` d'action `LOGIN` pour cet utilisateur, ou « Jamais ».
- **Nombre d'écritures** : nombre de lignes de `entries` où `created_by` vaut cet utilisateur.
- **Actions** : « Modifier » pour chaque utilisateur. « Supprimer » seulement si l'utilisateur n'est pas le compte connecté **et** n'a créé aucune écriture (sinon le bouton n'est pas affiché).

### Formulaire (création et édition)

- Un seul formulaire, en haut de la page, avec un titre qui dépend du mode : « Nouvel utilisateur » (création) ou « Modifier l'utilisateur » (édition).
- Champs : « Nom d'utilisateur * » (obligatoire) et « Mot de passe » :
  - à la création, le libellé est « Mot de passe * » et le champ est obligatoire ;
  - à l'édition, le libellé est « Mot de passe (laisser vide pour conserver) » et le champ est facultatif.
- Bouton « Créer » en création, « Mettre à jour » en édition. En édition, un lien « Annuler » revient à la liste.
- **Mode édition** : cliquer « Modifier » recharge la même page avec `?edit=<id>`. Le formulaire est alors pré-rempli avec le nom d'utilisateur (jamais le mot de passe).

### Validation (dans l'ordre, tous les messages sont affichés)

1. Nom d'utilisateur vide → « Le nom d'utilisateur est obligatoire. »
2. Nom déjà utilisé par un **autre** utilisateur → « Ce nom d'utilisateur existe déjà. »
3. Création sans mot de passe → « Le mot de passe est obligatoire pour un nouvel utilisateur. »

Les messages sont joints par un espace dans un seul bandeau d'erreur.

**Après une erreur** : pas de redirection. La page est réaffichée avec le bandeau, et le formulaire ne reprend **pas** la saisie (il est vide à la création, ou relu depuis la base à l'édition). C'est le même comportement que B-SOC-1 : voir `docs/issues/bugs-legacy.md` (B-USR-1).

### Enregistrement

- **Création** : insertion avec le hash du mot de passe, `created_at = datetime('now')`. Message de succès « Utilisateur créé. ».
- **Modification** : mise à jour du nom. Le mot de passe n'est mis à jour que s'il est saisi. Message « Utilisateur mis à jour. ». Après succès, redirection vers la liste (POST-redirect-GET).
- **Suppression** : deux contrôles avant suppression, dans l'ordre :
  1. Si c'est le compte connecté → erreur « Vous ne pouvez pas supprimer votre propre compte. »
  2. Si l'utilisateur a créé au moins une écriture → erreur « Impossible de supprimer : cet utilisateur a créé des écritures. »
  Sinon suppression, message « Utilisateur supprimé. », redirection vers la liste.

### Hash du mot de passe

`md5('legacy' . mot_de_passe)`, identique à `modern/src/lib/auth.ts` (fonction `hashPassword`). C'est le seul hash que la connexion moderne sait vérifier.

### Audit

| Action | Entité | ID | Détail |
|---|---|---|---|
| `CREATE` | `users` | id créé | « User <nom> created » |
| `UPDATE` | `users` | id modifié | « User <nom> updated » |
| `DELETE` | `users` | id supprimé | « User deleted » |

Avec l'utilisateur connecté comme auteur.

### Connexion et déconnexion (ajout nécessaire à la parité)

- **Connexion réussie** : écrire `LOGIN` / `user` / id de l'utilisateur / « User logged in ». Sans cette ligne, « Dernière connexion » reste « Jamais ».
- **Déconnexion** : écrire `LOGOUT` / `user` / id de l'utilisateur / « User logged out ». Même logique que le legacy (`legacy/www/lib/auth.php`).

## Critères d'acceptation

Vérifiés sur la page moderne, avec le seed standard.

1. **Affichage** — La page s'ouvre, le titre contient « Utilisateurs », la liste contient `admin`, le formulaire contient les champs `username` et `password`, et chaque ligne a un lien « Modifier ». *(équivalent de `testUsersPageLoads`, `testUsersPageShowsAdmin`, `testUsersPageHasCreateForm`, `testUsersPageHasEditButtons`)*
2. **Création** — Créer `testuserNNN` avec un mot de passe : redirection vers la liste, message « Utilisateur créé. », le nouveau nom apparaît dans la liste. *(équivalent de `testCreateUser`)*
3. **Connexion du nouveau compte** — Se connecter avec le compte créé fonctionne.
4. **Modification du nom** — Renommer un utilisateur : message « Utilisateur mis à jour. », nouveau nom dans la liste.
5. **Mot de passe conservé** — Modifier sans saisir de mot de passe : l'ancien mot de passe reste valide.
6. **Mot de passe changé** — Modifier avec un nouveau mot de passe : le nouveau fonctionne, l'ancien non.
7. **Édition** — « Modifier » ouvre `?edit=<id>`, le formulaire est pré-rempli avec le nom, le titre est « Modifier l'utilisateur », le bouton « Mettre à jour » et le lien « Annuler » sont présents.
8. **Validation** — Nom vide → message 1 ; nom existant → message 2 ; création sans mot de passe → message 3 ; aucune ligne n'est créée.
9. **Perte de saisie** — Après une erreur, le formulaire ne reprend pas la saisie (B-USR-1).
10. **Suppression autorisée** — Supprimer un utilisateur sans écriture : message « Utilisateur supprimé. », la ligne disparaît.
11. **Suppression interdite (soi-même)** — Le bouton « Supprimer » n'est pas affiché pour le compte connecté.
12. **Suppression interdite (écritures)** — Le bouton « Supprimer » n'est pas affiché pour un utilisateur ayant créé des écritures ; un POST forcé affiche « Impossible de supprimer : cet utilisateur a créé des écritures. » et ne supprime rien.
13. **Colonnes** — « Dernière connexion » affiche la date après une connexion, « Jamais » sinon ; « Nb écritures » est juste.
14. **Audit** — Création, modification et suppression produisent les lignes d'audit du tableau ci-dessus.
15. **Accès** — Non connecté, la page redirige vers la connexion.

## Bugs legacy à consigner (non corrigés)

- **B-USR-1** : après une erreur de validation, le formulaire ne reprend pas la saisie (voir « Après une erreur »). Même mécanisme que B-SOC-1.

## Notes d'implémentation (non contractuelles)

- Le squelette fournit l'accès SQLite (`modern/src/lib/db.ts`), l'authentification (`modern/src/lib/auth.ts`) et le layout `(app)`. Les réutiliser.
- Le modèle de la page Société (`modern/src/app/(app)/admin/societe/`) sert de référence pour les server actions, le message de succès et les redirections.
- La table `entries` possède la colonne `created_by` (schéma partagé avec le legacy) : le compteur d'écritures s'appuie dessus.
