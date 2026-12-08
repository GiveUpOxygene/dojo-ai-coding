# 03 — Modifier un compte

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [02](02-creation.md)
**Référence legacy** : `legacy/www/modules/setup/accounts.php` (action `update`, mode `?edit=`)

## Objectif

Permettre de modifier code, libellé, type et actif d'un compte, via le même formulaire que la création.

## À faire

- « Modifier » ouvre `?edit=<id>` : titre « Modifier le compte », formulaire pré-rempli (type sélectionné, case Actif reflétant la base), bouton « Mettre à jour », lien « Annuler » vers la liste.
- Id inconnu : création, comme le legacy.
- Mêmes saisie et validation qu'à la création ; le doublon s'entend hors du compte en cours.
- Erreur : pas de redirection, formulaire relu depuis la base (B-PLC-1).
- Mise à jour, audit `UPDATE` / `accounts` / id / « Account <code> updated ».
- Succès : « Compte mis à jour. », redirection vers la liste.
- Reproduire B-PLC-2 : pas de vérification que l'id existe.

## Critères d'acceptation

- [ ] « Modifier » ouvre `?edit=<id>`, titre « Modifier le compte », « Mettre à jour » et « Annuler » présents.
- [ ] Le type courant est sélectionné dans la liste.
- [ ] Modifier le libellé : « Compte mis à jour. », audit `UPDATE` présent.
- [ ] Renommer vers le code d'un autre compte : « Ce code de compte existe déjà. ». Garder son propre code : pas d'erreur.
- [ ] Après une erreur, le formulaire est relu depuis la base (B-PLC-1).
- [ ] Un id inexistant produit « Compte mis à jour. » et une ligne d'audit, sans rien modifier (B-PLC-2).
