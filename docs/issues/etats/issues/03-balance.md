# 03 — Balance générale

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/reports/trial_balance.php`, `ReportsTest` → `testTrialBalancePageLoads`, `testTrialBalanceShowsAccounts`

## Objectif

Remplacer le stub `modern/src/app/(app)/etats/balance/` par la balance générale : un compte par ligne, totaux, soldes débiteurs et créditeurs, contrôle d'équilibre. Pas de filtre.

## À faire

- Un compte affiché seulement si `SUM(débit) > 0 OR SUM(crédit) > 0` (clause `HAVING`, B-ETA-2) ; tri par code.
- Colonnes : Compte, Libellé, Total Débit, Total Crédit, Solde Débit (si > 0), Solde Crédit (valeur absolue, si < 0).
- Résumé : « Total Mouvements Débit », « Total Mouvements Crédit », « Total Soldes Débiteurs », « Total Soldes Créditeurs ».
- Pied « TOTAUX ».
- Contrôle : « Balance équilibrée » (vert) si écart ≤ 0.01, sinon « Attention : écart de <montant> » (rouge).
- Sans compte : « Aucune donnée pour les critères sélectionnés. ».

## Critères d'acceptation

- [ ] La page s'ouvre avec le titre « Balance Générale » et contient `512000` (PRD 1, 8).
- [ ] « Balance équilibrée » sur le seed, vérifié par SQL (PRD 9).
- [ ] Un compte dont tous les montants sont négatifs n'apparaît pas, mais ses lignes sont visibles dans le grand livre (B-ETA-2, PRD 10).
- [ ] Soldes : débiteur si positif, créditeur (valeur absolue) si négatif, vide sinon (PRD 12).
- [ ] Formats conformes (PRD 12). Aucune donnée : message (PRD 13).
- [ ] Non connecté : redirection (PRD 1). Aucune écriture en base (PRD 14).
