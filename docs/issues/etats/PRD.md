# PRD — Pages « États » (journal, grand livre, balance)

## Référence legacy

- Journal : `legacy/www/modules/reports/journal.php`
- Grand livre : `legacy/www/modules/reports/ledger.php`
- Balance : `legacy/www/modules/reports/trial_balance.php`
- Formats et helpers : `legacy/www/lib/utils.php` (`format_money`, `format_date`, `get_journals`)
- Tests de référence : `legacy/tests/functional/ReportsTest.php` (pages chargent, titre, `VE2026-`, `512000`)
- Cible moderne : `modern/src/app/(app)/etats/` (aujourd'hui des pages stub : `journal`, `grand-livre`, `balance`)

## Objectif

Permettre à un utilisateur connecté de consulter trois états comptables en lecture seule : le journal des pièces, le grand livre par compte et la balance générale. Les états ne lisent que les écritures validées. Pas d'export ni de PDF (absents du legacy).

## Périmètre

**Dans le périmètre**

- Page Journal : pièces par journal, filtre journal, totaux de la sélection.
- Page Grand livre : lignes par compte, filtre par plage de comptes et par journal, solde courant.
- Page Balance : un compte par ligne, totaux, soldes débiteurs et créditeurs, contrôle d'équilibre.

**Hors périmètre**

- Export, impression, PDF : absents du legacy.
- Filtre par date : absent du legacy.
- Correction des bugs legacy : on reproduit, on consigne dans `docs/issues/bugs-legacy.md`.

## Règles de gestion

### Règles communes

- Seules les écritures au statut `posted` sont prises en compte (toutes le sont dans le seed).
- Un filtre « vide » au sens PHP (`""` ou `"0"`) est ignoré, comme dans le legacy.
- Montants : `formatMoney` (`1 234,56 EUR`, signe moins pour un négatif, `0,00 EUR` pour zéro).
- Dates : `formatDate` (`dd/mm/yyyy`).
- Sans résultat : « Aucune donnée pour les critères sélectionnés. ».

### Journal (`/etats/journal`)

- **Filtre** : liste déroulante « Tous » + journaux **actifs** (`get_journals()`), bouton « Afficher », lien « Reset ».
- **Tri** : par code de journal, puis date d'écriture, puis id.
- **Par journal** : un titre « Journal <code> - <libellé> », puis un tableau.
- **Par pièce** : une ligne de titre grise (« <date> - <numéro> - <libellé> »), les lignes de la pièce (date vide, numéro vide, compte `code`, libellé de ligne, débit et crédit affichés seulement s'ils sont > 0), puis une ligne « Total pièce » avec les **totaux de l'en-tête** de la pièce (`entries.total_debit` et `total_credit`).
- **Résumé** (trois cases) : « Nb Pièces » (nombre de pièces de la sélection), « Total Débit » et « Total Crédit » : sommes des **totaux d'en-tête** (voir B-ETA-1).
- **Pied** : « TOTAL GÉNÉRAL : Débit : … | Crédit : … » (mêmes sommes d'en-tête).

### Grand livre (`/etats/grand-livre`)

- **Filtres** : « Compte de » et « à » (texte, comparaison de chaînes, voir ci-dessous), liste déroulante journal (« Tous » + journaux actifs, affiche le code seul), bouton « Afficher », lien « Reset ».
- **Comparaison de comptes** : `code >= compte_de` et `code <= compte_a` comme chaînes (pas numérique). Une valeur vide est ignorée.
- **Tri** : par code de compte, puis date d'écriture, puis id d'écriture, puis numéro de ligne.
- **Par compte** : un titre « <code> - <libellé> », puis un tableau. Seuls les comptes ayant au moins une ligne dans la sélection sont affichés (y compris les comptes inactifs).
- **Colonnes** : Date, Journal (code), N° Pièce, Libellé (libellé de ligne), Débit, Crédit (affichés seulement si > 0), Solde (solde courant = cumul débit − crédit, depuis la première ligne du compte).
- **Pied du compte** : « Total <code> » avec totaux débit et crédit du compte, et solde = débit − crédit.
- **Résumé** (trois cases) : « Total Débit », « Total Crédit » (sommes des lignes), « Nb Comptes » (nombre de comptes affichés).
- **Pied général** : « TOTAL GÉNÉRAL » non présent dans le legacy : seules les cases du résumé donnent les totaux.

### Balance (`/etats/balance`)

- **Pas de filtre** : la page affiche toujours tous les comptes.
- **Compte affiché** : seulement si `SUM(débit) > 0 OR SUM(crédit) > 0` (clause `HAVING`, voir B-ETA-2). Tri par code de compte.
- **Colonnes** : Compte (code), Libellé, Total Débit, Total Crédit, Solde Débit, Solde Crédit. Le solde = total débit − total crédit ; « Solde Débit » si > 0, « Solde Crédit » (valeur absolue) si < 0 ; sinon vide.
- **Résumé** (quatre cases) : « Total Mouvements Débit », « Total Mouvements Crédit », « Total Soldes Débiteurs », « Total Soldes Créditeurs ».
- **Pied** : « TOTAUX » avec les mêmes sommes.
- **Contrôle** sous le tableau : « Balance équilibrée » (vert) si |total soldes débiteurs − total soldes créditeurs| ≤ 0.01, sinon « Attention : écart de <montant> » (rouge).
- **Sans compte** : « Aucune donnée pour les critères sélectionnés. ».

## Critères d'acceptation

Vérifiés sur les pages modernes, avec le seed standard (contrôles SQL à l'appui).

1. **Pages** — Chaque page s'ouvre pour un utilisateur connecté, avec le titre du legacy (« État du Journal », « Grand Livre », « Balance Générale »). Non connecté : redirection vers la connexion.
2. **Journal, contenu** — La page contient `VE2026-000001`. Le « Nb Pièces » correspond au nombre d'écritures posted du seed.
3. **Journal, filtre** — Filtre sur VE : seules les pièces VE, et les totaux de la sélection. Filtre `0` ignoré.
4. **Journal, totaux** — Totaux d'en-tête de chaque pièce, totaux généraux égaux à leur somme.
5. **Grand livre, contenu** — La page contient `512000` et `Total 512000`. Les comptes sont triés par code.
6. **Grand livre, filtre de plage** — Plage `411000` à `411000` : un seul compte. Comparaison de chaînes vérifiée (ex. borne `4` : tous les comptes commençant par `4` ou au-delà).
7. **Grand livre, solde courant** — Le solde d'une ligne = cumul débit − crédit des lignes précédentes du compte, avec la ligne courante.
8. **Balance, contenu** — La page contient `512000`. Chaque compte affiché a au moins un mouvement non nul.
9. **Balance, contrôle** — « Balance équilibrée » sur le seed (vérifié par SQL : somme des soldes débiteurs = somme des soldes créditeurs).
10. **Balance, compte masqué** — Un compte dont tous les montants sont négatifs n'apparaît pas dans la balance, mais ses lignes sont visibles dans le grand livre (B-ETA-2).
11. **Journal, orphelin** — Une pièce sans lignes (B-ECR-2) compte dans « Nb Pièces » et dans les totaux du journal, mais n'apparaît dans ni le grand livre ni la balance (B-ETA-1).
12. **Formats** — Montants `1 234,56 EUR`, négatif avec signe moins, zéro `0,00 EUR`, dates `dd/mm/yyyy`.
13. **Aucune donnée** — Un filtre sans résultat affiche « Aucune donnée pour les critères sélectionnés. ».
14. **Aucune écriture en base** — Les états ne modifient rien.

## Bugs legacy à consigner (non corrigés)

- **B-ETA-1** : le journal additionne les totaux d'en-tête des pièces, alors que le grand livre et la balance additionnent les lignes. Une pièce orpheline (B-ECR-2) compte dans le journal (« Nb Pièces », totaux) mais pas ailleurs : les trois états peuvent donner des totaux différents.
- **B-ETA-2** : la balance masque les comptes dont les sommes débit et crédit ne sont pas strictement positives (`HAVING … > 0`). Un compte ne contenant que des montants négatifs (B-ECR-4) disparaît de la balance, alors qu'il a des mouvements dans le grand livre. Le contrôle d'équilibre ne voit donc pas ces mouvements.

## Notes d'implémentation (non contractuelles)

- Les états ne lisent que `entries`, `entry_lines`, `accounts` et `journals` : pas de cache ni de table de synthèse.
- Pour B-ETA-1, les totaux du journal se lisent sur `entries` (pas sur les lignes) ; pour le grand livre et la balance, sur `entry_lines`.
- Les pages reprennent les composants et formats de la page Écritures (`formatMoney`, `formatDate`, pagination non utilisée ici : les états ne sont pas paginés dans le legacy).
