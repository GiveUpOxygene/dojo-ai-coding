# 02 — Créer un utilisateur

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-liste.md)
**Référence legacy** : `legacy/www/modules/admin/users.php` (action `create`), `AdminTest` → `testUsersPageHasCreateForm`, `testCreateUser`

## Objectif

Ajouter le formulaire de création, avec validation, hash du mot de passe, message de succès et audit `CREATE`.

## À faire

- Formulaire en haut de la page, titre « Nouvel utilisateur », champs « Nom d'utilisateur * » et « Mot de passe * », bouton « Créer ».
- Validation dans l'ordre, tous les messages affichés dans un bandeau : nom vide ; nom déjà utilisé ; mot de passe vide (« Le mot de passe est obligatoire pour un nouvel utilisateur. »).
- En cas d'erreur : **pas de redirection**, la page est réaffichée avec les messages, et le formulaire ne reprend pas la saisie (B-USR-1, à reproduire).
- Hash : `md5('legacy' . mot_de_passe)`, identique à `hashPassword` de `modern/src/lib/auth.ts`. Ne pas en changer.
- Insertion avec `created_at = datetime('now')`.
- Audit : `CREATE` / `users` / id créé / « User <nom> created », avec l'utilisateur connecté comme auteur. Dans la même transaction que l'insertion.
- Succès : message « Utilisateur créé. », puis redirection vers la liste (POST-redirect-GET).

## Critères d'acceptation

- [ ] Créer `testuserNNN` avec un mot de passe : redirection, message « Utilisateur créé. », le nom apparaît dans la liste.
- [ ] Se connecter avec le compte créé fonctionne.
- [ ] Nom vide → « Le nom d'utilisateur est obligatoire. » ; aucune ligne créée.
- [ ] Nom déjà utilisé → « Ce nom d'utilisateur existe déjà. » ; aucune ligne créée.
- [ ] Création sans mot de passe → « Le mot de passe est obligatoire pour un nouvel utilisateur. » ; aucune ligne créée.
- [ ] Les trois erreurs cumulées s'affichent ensemble dans un seul bandeau.
- [ ] Après une erreur, le formulaire est vide (B-USR-1).
- [ ] Une ligne d'audit `CREATE` / `users` existe après une création réussie, et aucune après une erreur.
