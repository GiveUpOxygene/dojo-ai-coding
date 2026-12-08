# 03 — Modifier un utilisateur

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [02](02-creation.md)
**Référence legacy** : `legacy/www/modules/admin/users.php` (action `update`, mode `?edit=`)

## Objectif

Permettre de modifier le nom d'utilisateur et, optionnellement, le mot de passe, via le même formulaire que la création.

## À faire

- « Modifier » ouvre la même page avec `?edit=<id>`. Le titre devient « Modifier l'utilisateur », le libellé du mot de passe devient « Mot de passe (laisser vide pour conserver) » (facultatif), le bouton devient « Mettre à jour », et un lien « Annuler » revient à la liste.
- Le formulaire est pré-rempli avec le nom. Le mot de passe n'est jamais pré-rempli.
- Validation : nom vide ; nom déjà utilisé par un **autre** utilisateur (le compte lui-même est exclu de la vérification). Pas de contrôle de mot de passe en édition.
- Erreur : pas de redirection, pas de reprise de saisie (B-USR-1).
- Enregistrement : mise à jour du nom ; le mot de passe n'est mis à jour que s'il est saisi, avec le même hash que la création.
- Audit : `UPDATE` / `users` / id / « User <nom> updated ».
- Succès : message « Utilisateur mis à jour. », redirection vers la liste.

## Critères d'acceptation

- [ ] « Modifier » ouvre `?edit=<id>`, le titre et le bouton sont ceux du mode édition, le lien « Annuler » revient à la liste.
- [ ] Le champ mot de passe est vide et facultatif.
- [ ] Renommer un utilisateur : message « Utilisateur mis à jour. », nouveau nom dans la liste.
- [ ] Modifier sans mot de passe : l'ancien mot de passe reste valide.
- [ ] Modifier avec un nouveau mot de passe : le nouveau fonctionne, l'ancien non.
- [ ] Renommer vers un nom déjà pris par un autre compte → « Ce nom d'utilisateur existe déjà. ». Garder son propre nom ne produit pas d'erreur.
- [ ] Nom vide → « Le nom d'utilisateur est obligatoire. ».
- [ ] Après une erreur, le formulaire est relu depuis la base, pas depuis la saisie (B-USR-1).
- [ ] Une ligne d'audit `UPDATE` / `users` existe après une modification réussie.
