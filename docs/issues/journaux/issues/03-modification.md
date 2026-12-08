# 03 — Modifier un journal

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [02](02-creation.md)
**Référence legacy** : `legacy/www/modules/setup/journals.php` (action `update`, mode `?edit=`)

## Objectif

Permettre de modifier tous les champs d'un journal, via le même formulaire que la création.

## À faire

- « Modifier » ouvre `?edit=<id>` : titre « Modifier le journal », formulaire pré-rempli (code, libellé, préfixe, prochain numéro, case Actif reflétant la base), bouton « Mettre à jour », lien « Annuler ».
- Id inconnu : retomber en création, comme le legacy.
- Mêmes normalisation et validation qu'à la création, sauf que le code déjà utilisé s'entend hors du journal en cours.
- Erreur : pas de redirection, formulaire relu depuis la base (B-JRN-1).
- Mise à jour de tous les champs, audit `UPDATE` / `journals` / id / « Journal <CODE> updated ».
- Succès : « Journal mis à jour. », redirection vers la liste.
- Reproduire B-JRN-2 : pas de vérification que l'id existe.

## Critères d'acceptation

- [ ] « Modifier » ouvre `?edit=<id>`, le titre et le bouton sont ceux du mode édition, « Annuler » revient à la liste.
- [ ] Modifier le libellé d'un journal : « Journal mis à jour. », nouveau libellé dans la liste, audit `UPDATE` présent.
- [ ] Renommer un journal vers le code d'un autre : « Ce code de journal existe déjà. ». Garder son propre code : pas d'erreur.
- [ ] Décocher « Actif » : la ligne affiche « Non ».
- [ ] Après une erreur, le formulaire est relu depuis la base (B-JRN-1).
- [ ] Un id inexistant produit « Journal mis à jour. » et une ligne d'audit, sans rien modifier (B-JRN-2).
