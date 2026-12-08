# 01 — État du journal

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/reports/journal.php`, `ReportsTest` → `testJournalReportPageLoads`, `testJournalReportShowsEntries`, `testJournalReportFilterByJournal`

## Objectif

Remplacer le stub `modern/src/app/(app)/etats/journal/` par l'état du journal : pièces groupées par journal, filtre journal, résumé et totaux généraux (sur les totaux d'en-tête, voir B-ETA-1).

## À faire

- Filtre journal : « Tous » + journaux actifs ; valeur `"0"` ignorée ; bouton « Afficher » ; lien « Reset ».
- Tri : code de journal, date, id.
- Un titre « Journal <code> - <libellé> » et un tableau par journal.
- Par pièce : ligne de titre grise, lignes de la pièce (débit et crédit affichés seulement s'ils sont > 0), ligne « Total pièce » avec les totaux d'en-tête.
- Résumé : « Nb Pièces », « Total Débit », « Total Crédit » (sommes des totaux d'en-tête).
- Pied « TOTAL GÉNÉRAL : Débit : … | Crédit : … ».
- Sans résultat : « Aucune donnée pour les critères sélectionnés. ».

## Critères d'acceptation

- [ ] La page s'ouvre avec le titre « État du Journal », contient `VE2026-000001` ; « Nb Pièces » = nombre d'écritures du seed (PRD 1, 2).
- [ ] Filtre VE : seules les pièces VE ; `0` ignoré (PRD 3).
- [ ] Totaux d'en-tête par pièce et totaux généraux égaux à leur somme (PRD 4).
- [ ] Une pièce orpheline compte dans « Nb Pièces » et les totaux (B-ETA-1, PRD 11).
- [ ] Formats et messages conformes (PRD 12, 13).
- [ ] Non connecté : redirection vers la connexion (PRD 1).
- [ ] Aucune écriture en base (PRD 14).
