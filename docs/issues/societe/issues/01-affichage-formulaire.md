# 01 — Afficher la page Société avec le formulaire pré-rempli

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/setup/company.php` (partie GET), `SetupTest` → `testCompanyPageLoads`, `testCompanyPageHasForm`

## Objectif

Remplacer le `StubPage` de `modern/src/app/(app)/admin/societe/page.tsx` par une vraie page en lecture seule : le formulaire s'affiche avec les paramètres lus en base. Pas encore d'enregistrement.

## À faire

- Lire la ligne `company` où `id = 1` depuis SQLite (accès via `modern/src/lib/db.ts`).
- Afficher le titre « Paramétrage de la Société » et le formulaire avec les champs `currency`, `fiscal_year_start`, `fiscal_year_end` (libellés et options exacts, cf. PRD « Champs »).
- Pré-remplir les champs avec les valeurs lues. Si aucune ligne n'existe, appliquer les valeurs par défaut du PRD.
- Le bouton « Enregistrer » est présent mais ne fait rien pour l'instant.
- Le layout `(app)` et la protection par connexion existent déjà : ne pas les réécrire.

## Critères d'acceptation

- [ ] Connecté, la page s'ouvre et affiche « Paramétrage de la Société ».
- [ ] Le formulaire contient les champs `currency`, `fiscal_year_start`, `fiscal_year_end`.
- [ ] Avec le seed standard : devise EUR, début 2026-01-01, fin 2026-12-31.
- [ ] La liste déroulante propose EUR, USD, GBP, CHF, et la devise enregistrée est sélectionnée.
- [ ] Non connecté, la page redirige vers la connexion.
- [ ] Aucune écriture en base.
