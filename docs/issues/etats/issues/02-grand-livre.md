# 02 — Grand livre

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/reports/ledger.php`, `ReportsTest` → `testLedgerReportPageLoads`, `testLedgerReportShowsAccounts`

## Objectif

Remplacer le stub `modern/src/app/(app)/etats/grand-livre/` par le grand livre : lignes groupées par compte, plage de comptes et filtre journal, solde courant, résumé.

## À faire

- Filtres : « Compte de » et « à » (comparaison de chaînes, valeur vide ignorée), journal (« Tous » + journaux actifs, code seul), « Afficher », « Reset ».
- Tri : code de compte, date, id d'écriture, numéro de ligne.
- Un titre « <code> - <libellé> » et un tableau par compte, seulement pour les comptes ayant des lignes dans la sélection (comptes inactifs compris).
- Colonnes : Date, Journal, N° Pièce, Libellé, Débit, Crédit (affichés si > 0), Solde courant (cumul débit − crédit).
- Pied du compte « Total <code> » : débit, crédit, solde = débit − crédit.
- Résumé : « Total Débit », « Total Crédit » (sommes des lignes), « Nb Comptes ».
- Pas de « TOTAL GÉNÉRAL » (absent du legacy).

## Critères d'acceptation

- [ ] La page s'ouvre avec le titre « Grand Livre », contient `512000` et `Total 512000` (PRD 1, 5).
- [ ] Comptes triés par code (PRD 5).
- [ ] Plage `411000` à `411000` : un seul compte ; comparaison de chaînes vérifiée (PRD 6).
- [ ] Solde courant : cumul des lignes précédentes du compte, ligne courante incluse (PRD 7).
- [ ] Filtre journal : seules les lignes du journal ; `0` ignoré (PRD 3, 6).
- [ ] Un filtre sans résultat affiche « Aucune donnée pour les critères sélectionnés. » (PRD 13).
- [ ] Formats conformes (PRD 12).
- [ ] Non connecté : redirection (PRD 1). Aucune écriture en base (PRD 14).
