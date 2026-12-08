# PRD — Page « Société » (paramétrage de la société)

## Référence legacy

- Page : `legacy/www/modules/setup/company.php` (menu : Admin → Société)
- Tests de référence : `legacy/tests/functional/SetupTest.php` (section « Company Settings »)
- Cible moderne : `modern/src/app/(app)/admin/societe/page.tsx` (aujourd'hui un `StubPage`)

## Objectif

Permettre à un utilisateur connecté de consulter et modifier les paramètres de la société : devise et dates de début et de fin d'exercice. La page moderne doit produire le même comportement que le legacy, écran par écran (cf. décisions de cadrage dans [CONTEXT.md](../../../CONTEXT.md) et le plan de migration).

## Périmètre

**Dans le périmètre**

- Affichage du formulaire pré-rempli avec les paramètres enregistrés (table `company`, ligne `id = 1`).
- Modification de la devise, de la date de début et de la date de fin d'exercice.
- Validation et messages d'erreur identiques au legacy.
- Message de succès après enregistrement.
- Trace dans le journal d'audit à chaque enregistrement réussi.

**Hors périmètre**

- Modification du nom de la société : le legacy ne l'affiche ni ne le modifie. Le champ `name` garde sa valeur de seed (« Ketchup Compta »).
- Clôture d'exercice : la colonne `fiscal_year_closed` existe en base mais la page legacy ne la lit ni ne la modifie.
- Gestion des rôles : toute personne connectée peut modifier la page (décision de cadrage).
- Correction des bugs legacy : on reproduit le comportement tel quel, les bugs sont consignés à part (décision de cadrage).

## Règles de gestion

### Champs

| Champ | Libellé (identique au legacy) | Type | Obligatoire | Valeurs |
|---|---|---|---|---|
| `currency` | Devise | liste déroulante | oui (valeur par défaut) | `EUR` (Euro), `USD` (Dollar US), `GBP` (Livre Sterling), `CHF` (Franc Suisse) |
| `fiscal_year_start` | Début exercice * | date | oui | date |
| `fiscal_year_end` | Fin exercice * | date | oui | date |

- Le libellé des devises suit le format `CODE - Nom` (ex. « EUR - Euro »).
- Le bouton d'enregistrement s'intitule « Enregistrer ».
- Le titre de la page est « Paramétrage de la Société » (le titre de l'onglet est « Paramétrage Société »).

### Format des dates acceptées

Le serveur accepte deux formats en saisie :

- `DD/MM/YYYY` (converti en `YYYY-MM-DD`) ;
- `YYYY-MM-DD` (accepté tel quel).

Toute autre valeur est considérée comme vide (cf. `parse_date()` dans `legacy/www/lib/utils.php`) et déclenche l'erreur « dates obligatoires ».

### Validation (dans l'ordre)

1. Si l'une des deux dates est vide ou invalide → erreur : « Les dates de l'exercice sont obligatoires. »
2. Si la date de début est supérieure ou égale à la date de fin → erreur : « La date de fin doit être postérieure à la date de début. »

Les deux erreurs peuvent apparaître ensemble : dans ce cas, les deux messages sont affichés, séparés par un espace, dans un seul bandeau. **Quand la date de début est vide ou invalide, le message 2 apparaît aussi** (voir B-SOC-2). Une date de fin vide ne déclenche que le message 1.

Remarque : la date de début égale à la date de fin est refusée (comparaison stricte « fin > début »).

### Enregistrement

- Si la ligne `id = 1` existe, elle est mise à jour (devise, début, fin). Le nom et `fiscal_year_closed` ne sont pas touchés.
- Si elle n'existe pas, elle est créée avec le nom « Ketchup Compta ». Ce cas ne devrait pas se produire avec le seed, mais le comportement doit exister.
- Après succès : message « Paramètres de la société enregistrés. », puis redirection vers la page (méthode POST-redirect-GET).
- Une entrée d'audit est écrite : action `UPDATE`, entité `company`, id `1`, détail « Company settings updated », avec l'utilisateur connecté.

### Cas d'erreur

- En cas d'erreur de validation, **aucune écriture n'a lieu**.
- Le message d'erreur est affiché, mais le formulaire est **ré-affiché avec les valeurs enregistrées en base, et non avec les valeurs saisies** : la saisie est perdue. C'est un comportement legacy, reproduit tel quel (voir « Bugs legacy » ci-dessous).

### Valeurs par défaut (si aucune ligne n'existe)

- Devise : `EUR`
- Début : 1er janvier de l'année courante
- Fin : 31 décembre de l'année courante

## Critères d'acceptation

Chaque critère se vérifie sur la page moderne, avec le seed standard (`01_schema.sql` + `02_seed.sql`).

1. **Affichage** — En étant connecté, la page s'ouvre, affiche le titre « Paramétrage de la Société » et un formulaire contenant `currency`. *(équivalent de `testCompanyPageLoads` et `testCompanyPageHasForm`)*
2. **Pré-remplissage** — Les valeurs affichées sont celles du seed : devise EUR, début 2026-01-01, fin 2026-12-31.
3. **Liste des devises** — Les quatre devises sont proposées, et la devise enregistrée est sélectionnée.
4. **Modification réussie** — Changer la devise en USD et la fin en 2027-06-30, enregistrer : le message de succès s'affiche, la page recharge avec les nouvelles valeurs, et la base contient ces valeurs. Le nom « Ketchup Compta » est inchangé.
5. **Format DD/MM/YYYY** — Saisir `01/01/2027` comme début est accepté et stocké en `2027-01-01`.
6. **Dates manquantes** — Vider la date de début et enregistrer affiche « Les dates de l'exercice sont obligatoires. » **et** « La date de fin doit être postérieure à la date de début. » (cf. B-SOC-2). Vider la date de fin n'affiche que le premier message. Dans les deux cas, rien n'est écrit en base.
7. **Dates incohérentes** — Début 2026-12-31 et fin 2026-01-01 affiche « La date de fin doit être postérieure à la date de début. » et n'écrit rien en base.
8. **Début égal à fin** — Début = fin = 2026-06-30 est refusé avec le même message.
9. **Double erreur** — Dates vides ET début ≥ fin : les deux messages apparaissent dans le même bandeau, dans l'ordre 1 puis 2.
10. **Valeurs après erreur** — Après une erreur, le formulaire montre les valeurs de la base, pas celles saisies (comportement legacy).
11. **Audit** — Après un enregistrement réussi, une entrée `UPDATE` / `company` / `1` existe dans le journal d'audit, liée à l'utilisateur connecté.
12. **Accès** — Une personne non connectée est redirigée vers la page de connexion.

## Bugs legacy à consigner (non corrigés)

À consigner dans la liste des bugs legacy, à traiter hors migration :

- **B-SOC-1** : après une erreur de validation, la saisie de l'utilisateur est perdue au profit des valeurs de la base.
- **B-SOC-2** : si la date de début est vide ou invalide, `parse_date()` renvoie `null`, `db_escape(null)` renvoie la chaîne `'NULL'`, et la comparaison `'NULL' >= '2026-12-31'` (chaîne) est vraie. Le message « date de fin doit être postérieure… » s'affiche donc à tort en plus du message « obligatoires ». Le comportement est à reproduire tel quel.

## Hors critères (à décider plus tard)

- Gestion de la clôture d'exercice (`fiscal_year_closed`).
- Modification du nom de la société.
- Restriction d'accès par rôle.

## Notes d'implémentation (non contractuelles)

- Le squelette moderne fournit l'accès SQLite (`modern/src/lib/db.ts`), l'authentification (`modern/src/lib/auth.ts`) et le layout `(app)`. Les réutiliser plutôt que les réécrire.
- Le formulaire peut être un Server Action, mais le comportement observable doit rester celui décrit ici.
