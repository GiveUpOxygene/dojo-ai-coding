# 03 — Valider les dates et afficher les erreurs à l'identique du legacy

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [02](02-enregistrement-et-audit.md)
**Référence legacy** : `legacy/www/modules/setup/company.php` (bloc « Validation »), bugs **B-SOC-1** et **B-SOC-2** du PRD

## Objectif

Ajouter les deux règles de validation, leurs messages exacts, et le comportement après erreur. Les bugs legacy B-SOC-1 et B-SOC-2 sont reproduits à l'identique, pas corrigés.

## À faire

- Règle 1 : si l'une des deux dates est vide ou invalide → « Les dates de l'exercice sont obligatoires. »
- Règle 2 : si début ≥ fin → « La date de fin doit être postérieure à la date de début. »
- Les deux messages s'affichent dans un seul bandeau, séparés par un espace, dans l'ordre 1 puis 2.
- **B-SOC-2** : quand la date de **début** est vide ou invalide, le message 2 s'affiche aussi (une date de fin vide ne déclenche que le message 1). Reproduire : la comparaison se fait sur la chaîne `'NULL'` (ce que renvoie `db_escape(null)` côté legacy) et `'NULL' >= '2026-12-31'` est vrai, alors que `'2026-01-01' >= 'NULL'` est faux. Dans la version moderne, reproduire le résultat observable, sans reprendre le mécanisme SQL-escape.
- Aucune écriture en base quand une erreur survient.
- **B-SOC-1** : après une erreur, le formulaire réaffiche les valeurs **de la base**, pas celles saisies.
- Ajouter ces deux cas de bug dans la liste des bugs legacy à traiter plus tard (le fichier de liste n'existe pas encore, le créer si nécessaire).

## Critères d'acceptation

- [ ] Vider la date de début et enregistrer affiche « Les dates de l'exercice sont obligatoires. » et « La date de fin doit être postérieure à la date de début. », et n'écrit rien en base.
- [ ] Vider la date de fin et enregistrer n'affiche que « Les dates de l'exercice sont obligatoires. », et n'écrit rien en base.
- [ ] Début 2026-12-31 et fin 2026-01-01 affiche uniquement « La date de fin doit être postérieure à la date de début. ».
- [ ] Début = fin = 2026-06-30 affiche le message de la règle 2.
- [ ] Dates vides ET début ≥ fin : les deux messages apparaissent dans le même bandeau, dans l'ordre.
- [ ] Après une erreur, le formulaire affiche les valeurs enregistrées en base, pas celles saisies.
- [ ] Une date invalide (ni `DD/MM/YYYY` ni `YYYY-MM-DD`) est traitée comme vide.
