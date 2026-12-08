# 04 — Supprimer un utilisateur

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [03](03-modification.md)
**Référence legacy** : `legacy/www/modules/admin/users.php` (action `delete`)

## Objectif

Ajouter la suppression, avec les deux interdits du legacy et la confirmation à l'affichage.

## À faire

- Bouton « Supprimer » affiché seulement si la ligne n'est pas le compte connecté **et** n'a aucune écriture. Confirmation avant envoi : « Supprimer cet utilisateur ? » (même texte que le legacy).
- Côté serveur, les deux contrôles sont refaits, dans cet ordre (le serveur ne fait pas confiance au bouton affiché) :
  1. Compte connecté → « Vous ne pouvez pas supprimer votre propre compte. »
  2. Au moins une écriture créée → « Impossible de supprimer : cet utilisateur a créé des écritures. »
- Suppression : `DELETE` de la ligne `users`.
- Audit : `DELETE` / `users` / id / « User deleted ».
- Succès : message « Utilisateur supprimé. », redirection vers la liste. Les erreurs sont affichées sur la liste, sans rien supprimer.

## Critères d'acceptation

- [ ] Supprimer un utilisateur sans écriture : message « Utilisateur supprimé. », la ligne disparaît de la liste.
- [ ] Le bouton « Supprimer » n'est pas affiché pour le compte connecté ni pour un utilisateur ayant des écritures.
- [ ] Un POST forcé de suppression sur le compte connecté affiche « Vous ne pouvez pas supprimer votre propre compte. » et ne supprime rien.
- [ ] Un POST forcé de suppression sur un utilisateur ayant des écritures affiche « Impossible de supprimer : cet utilisateur a créé des écritures. » et ne supprime rien.
- [ ] Une ligne d'audit `DELETE` / `users` existe après une suppression réussie, et aucune après une erreur.
