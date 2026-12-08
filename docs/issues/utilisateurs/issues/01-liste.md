# 01 — Afficher la liste des utilisateurs

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien (le PRD est la seule prérequis)
**Référence legacy** : `legacy/www/modules/admin/users.php` (partie liste), `AdminTest` → `testUsersPageLoads`, `testUsersPageShowsAdmin`, `testUsersPageHasEditButtons`

## Objectif

Remplacer le `StubPage` de `modern/src/app/(app)/admin/utilisateurs/page.tsx` par la liste en lecture seule. Pas encore de formulaire ni d'action.

## À faire

- Lire les utilisateurs depuis SQLite, triés par nom d'utilisateur.
- Colonnes : ID, Nom d'utilisateur (avec « (vous) » pour le compte connecté), Créé le, Dernière connexion, Nb écritures, Actions.
- **Dernière connexion** : dernière ligne `audit_log` d'action `LOGIN` pour l'utilisateur, ou « Jamais ». (L'écriture de `LOGIN` arrive au ticket 05 : d'ici là, tout affiche « Jamais ».)
- **Nb écritures** : compte des lignes `entries` où `created_by` = l'utilisateur.
- Chaque ligne a « Modifier ». « Supprimer » est affiché seulement si la ligne n'est pas le compte connecté et n'a aucune écriture. Les actions elles-mêmes arrivent aux tickets 03 et 04 : pour l'instant, les boutons sont présents mais inactifs.
- Formats de date identiques au legacy (`format_datetime`).

## Critères d'acceptation

- [ ] Connecté, la page s'ouvre, le titre contient « Utilisateurs », la liste contient `admin`.
- [ ] Chaque ligne a un lien « Modifier ».
- [ ] Le compte connecté affiche « (vous) » et n'a pas de « Supprimer ».
- [ ] « Dernière connexion » vaut « Jamais » pour tous (pas encore de ligne `LOGIN`).
- [ ] « Nb écritures » est juste (0 si aucune écriture).
- [ ] Les utilisateurs sont triés par nom.
- [ ] Non connecté, la page redirige vers la connexion.
- [ ] Aucune écriture en base.
