# 02 — Enregistrer les paramètres valides et tracer l'audit

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-affichage-formulaire.md)
**Référence legacy** : `legacy/www/modules/setup/company.php` (partie POST), `audit_log()` dans `legacy/www/lib/auth.php`

## Objectif

Rendre le bouton « Enregistrer » fonctionnel pour les cas valides : mise à jour de la ligne `company`, message de succès, redirection, et entrée d'audit.

## À faire

- Traiter la soumission (Server Action ou route, au choix, tant que le comportement observable est celui du PRD).
- Parser les dates saisies : `DD/MM/YYYY` converti en `YYYY-MM-DD`, `YYYY-MM-DD` accepté tel quel.
- Mettre à jour `currency`, `fiscal_year_start`, `fiscal_year_end` de la ligne `id = 1`. Ne jamais toucher à `name` ni à `fiscal_year_closed`.
- Si la ligne n'existe pas, la créer avec le nom « Ketchup Compta ».
- Écrire une entrée d'audit : action `UPDATE`, entité `company`, id `1`, détail « Company settings updated », avec l'utilisateur connecté. Vérifier qu'une table d'audit existe dans le schéma moderne ; si ce n'est pas le cas, la créer dans le même esprit que le legacy.
- Message de succès « Paramètres de la société enregistrés. », puis redirection (POST-redirect-GET).

Pour ce ticket, la validation des erreurs n'est pas encore implémentée : elle arrive au ticket 03. Ne traiter ici que le cas où les deux dates sont valides et dans l'ordre.

## Critères d'acceptation

- [ ] Changer la devise en USD et la fin en 2027-06-30, enregistrer : message de succès, la page affiche les nouvelles valeurs, la base les contient.
- [ ] Le nom « Ketchup Compta » et `fiscal_year_closed` sont inchangés.
- [ ] Saisir `01/01/2027` comme début est accepté et stocké en `2027-01-01`.
- [ ] Une entrée `UPDATE` / `company` / `1` avec l'utilisateur connecté existe après enregistrement.
- [ ] Aucune entrée d'audit n'est créée si l'enregistrement échoue.
