# 05 — Tracer la connexion et la déconnexion dans l'audit

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien. Ce ticket ne touche que `modern/src/lib/auth.ts` et la route de déconnexion, pas la page Utilisateurs : il peut être fait en parallèle des tickets 02 à 04.
**Référence legacy** : `legacy/www/lib/auth.php` (`audit_log('LOGIN', ...)` et `audit_log('LOGOUT', ...)`)

## Objectif

Écrire les entrées `LOGIN` et `LOGOUT` dans `audit_log`, pour que la colonne « Dernière connexion » de la page Utilisateurs fonctionne.

## À faire

- Dans `login()` (`modern/src/lib/auth.ts`), après un mot de passe valide : écrire `LOGIN` / `user` / id de l'utilisateur / « User logged in ».
- Dans `logout()` (ou la route `modern/src/app/logout/route.ts`) : écrire `LOGOUT` / `user` / id de l'utilisateur / « User logged out », avant de supprimer le cookie. L'id vient de la session courante.
- Une connexion ratée n'écrit rien (comme le legacy : l'audit n'est écrit qu'après validation).
- Utiliser `writeAudit` de `modern/src/lib/audit.ts`.

## Critères d'acceptation

- [ ] Une connexion réussie ajoute une ligne `LOGIN` / `user` avec l'id du compte.
- [ ] Une connexion avec un mauvais mot de passe n'ajoute aucune ligne.
- [ ] Une déconnexion ajoute une ligne `LOGOUT` / `user` avec l'id du compte, et la session est bien fermée.
- [ ] Après une connexion, la page Utilisateurs affiche la date de dernière connexion au lieu de « Jamais ».
