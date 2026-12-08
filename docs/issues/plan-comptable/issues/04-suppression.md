# 04 — Supprimer un compte

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [03](03-modification.md)
**Référence legacy** : `legacy/www/modules/setup/accounts.php` (action `delete`)

## Objectif

Ajouter la suppression. Le bouton est affiché sur toutes les lignes, comme le legacy ; l'interdit est signalé par le serveur.

## À faire

- Bouton « Supprimer » sur **toutes** les lignes, avec confirmation « Supprimer ce compte ? ».
- Côté serveur : si le compte est utilisé dans `entry_lines` (`account_id`), erreur « Impossible de supprimer : ce compte est utilisé dans des écritures. », rien supprimé, aucun audit.
- Sinon : suppression, audit `DELETE` / `accounts` / id / « Account deleted », succès « Compte supprimé. », redirection vers la liste.
- Reproduire B-PLC-2 : pas de vérification que l'id existe.

## Critères d'acceptation

- [ ] « Supprimer » est affiché sur toutes les lignes.
- [ ] Supprimer un compte sans ligne d'écriture (le compte `TEST1` du ticket 02) : « Compte supprimé. », ligne disparue, audit `DELETE` présent.
- [ ] Supprimer un compte utilisé dans `entry_lines` : « Impossible de supprimer : ce compte est utilisé dans des écritures. », rien supprimé, aucun audit.
- [ ] Un id inexistant produit « Compte supprimé. » et une ligne d'audit, sans rien supprimer (B-PLC-2).
