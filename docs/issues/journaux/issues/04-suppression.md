# 04 — Supprimer un journal

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [03](03-modification.md)
**Référence legacy** : `legacy/www/modules/setup/journals.php` (action `delete`)

## Objectif

Ajouter la suppression, avec l'interdit du legacy et la confirmation à l'affichage.

## À faire

- Bouton « Supprimer » affiché seulement si le journal n'a aucune écriture, avec confirmation « Supprimer ce journal ? ».
- Côté serveur, le contrôle est refait : si le journal a au moins une écriture, erreur « Impossible de supprimer : ce journal contient des écritures. », rien supprimé, aucun audit.
- Sinon : suppression, audit `DELETE` / `journals` / id / « Journal deleted », succès « Journal supprimé. », redirection vers la liste.
- Reproduire B-JRN-2 : pas de vérification que l'id existe.
- **Attention aux tests** : une écriture validée ne peut pas être supprimée (trigger `trg_protect_posted_entries`). Pour tester le cas « journal avec écritures », utiliser le journal du seed qui en a déjà, ou créer une écriture de test sans toucher au trigger.

## Critères d'acceptation

- [ ] Supprimer un journal sans écriture (le journal `ce` créé au ticket 02) : « Journal supprimé. », la ligne disparaît, audit `DELETE` présent.
- [ ] Le bouton « Supprimer » n'est pas affiché pour un journal ayant des écritures.
- [ ] Un POST forcé de suppression sur un journal avec écritures affiche « Impossible de supprimer : ce journal contient des écritures. » et ne supprime rien (aucun audit).
- [ ] Un id inexistant produit « Journal supprimé. » et une ligne d'audit, sans rien supprimer (B-JRN-2).
