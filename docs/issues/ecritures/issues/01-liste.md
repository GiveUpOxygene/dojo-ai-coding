# 01 — Afficher la liste des écritures, avec filtres et pagination

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/entries/list.php`, `EntriesTest` → `testEntriesListPageLoads`, `testEntriesListShowsEntries`, `testEntriesListFilterByJournal`, `testEntriesListHasNewEntryButton`

## Objectif

Remplacer le stub `modern/src/app/(app)/ecritures/` par la liste en lecture seule, avec tri, filtres journal et recherche, pagination à 30 et total. Pas encore de saisie ni de consultation (tickets 02 et 03).

## À faire

- Tri : date d'écriture décroissante, puis id décroissant.
- Colonnes : Date, Journal, N° Pièce (lien vers `?id=<id>`, lien actif dès le ticket 02), Libellé, Débit, Crédit, Créé par, Actions « Voir ».
- Filtre journal : « Tous » + journaux actifs seulement ; valeur `"0"` ignorée.
- Recherche sur libellé ou numéro de pièce ; valeur `"0"` ignorée.
- Pagination à 30 ; page non numérique ou < 1 → 1 ; au-delà → dernière page ; liens conservant les filtres.
- « Total : N écritures », « Aucune écriture trouvée. » si vide.
- Bouton « Nouvelle écriture » (lien vers `/ecritures/nouvelle`).

## Critères d'acceptation

- [ ] La liste contient `VE2026-000001`, « Total : N écritures » correspond au seed (PRD 1).
- [ ] Tri par date décroissante puis id décroissant (PRD 2).
- [ ] Filtre VE : seules les pièces VE ; filtre `0` ignoré (PRD 3).
- [ ] Recherche par libellé ou numéro ; `0` ignoré (PRD 4).
- [ ] Pagination 30, liens filtrés, `page=999` → dernière page, `page=abc` → 1 (PRD 5).
- [ ] Filtre sans résultat : « Aucune écriture trouvée. » (PRD 6).
- [ ] Non connecté : redirection vers la connexion (PRD 18).
- [ ] Aucune écriture en base.
