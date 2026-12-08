# Bugs du legacy (à traiter hors migration)

Comportements du legacy (`legacy/`) reproduits à l'identique pendant la migration, puis consignés ici pour une correction ultérieure, décidée à part.

| Id | Page | Description | Reproduit dans |
|---|---|---|---|
| B-SOC-1 | Société (`legacy/www/modules/setup/company.php`) | Après une erreur de validation, le formulaire réaffiche les valeurs enregistrées en base, et non celles saisies : la saisie est perdue. | `modern/src/app/(app)/admin/societe/` (redirection vers la page, qui relit la base) |
| B-SOC-2 | Société (`legacy/www/modules/setup/company.php`) | Quand la date de début est vide ou invalide, `parse_date()` renvoie `null`, `db_escape(null)` renvoie la chaîne `'NULL'`, et la comparaison de chaînes `début >= fin` est vraie : le message « La date de fin doit être postérieure à la date de début. » s'affiche en plus du message « obligatoires ». Une date de fin vide ne déclenche pas ce message. | `modern/src/app/(app)/admin/societe/actions.ts` (`(start ?? "NULL") >= (end ?? "NULL")`) |
| B-USR-1 | Utilisateurs (`legacy/www/modules/admin/users.php`) | Après une erreur de validation, le formulaire ne reprend pas la saisie : il est vide à la création, relu depuis la base à l'édition. Même mécanisme que B-SOC-1. | `modern/src/app/(app)/admin/utilisateurs/` (à reproduire) |
| B-USR-2 | Utilisateurs (`legacy/www/modules/admin/users.php`) | À la modification, l'existence de l'id n'est pas vérifiée. Avec un id inexistant, la mise à jour ne touche aucune ligne, mais une ligne d'audit `UPDATE` est écrite et « Utilisateur mis à jour. » s'affiche. | `modern/src/lib/users.ts` (`updateUser`, reproduit tel quel) |
| B-USR-3 | Utilisateurs (`legacy/www/modules/admin/users.php`) | À la suppression, l'existence de l'id n'est pas vérifiée. Avec un id inexistant, `DELETE` ne supprime rien, mais une ligne d'audit `DELETE` est écrite et « Utilisateur supprimé. » s'affiche. Même cause que B-USR-2. | `modern/src/lib/users.ts` (`deleteUser`, reproduit tel quel) |
