# 01 — Afficher la liste des comptes, avec recherche, filtre et pagination

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien (le PRD est la seule prérequis)
**Référence legacy** : `legacy/www/modules/setup/accounts.php` (partie liste et filtres), `paginate()` et `pagination_links()` dans `legacy/www/lib/utils.php`, `SetupTest` → `testAccountsPageLoads`, `testAccountsPageShowsAccounts`

## Objectif

Remplacer le `StubPage` de `modern/src/app/(app)/admin/plan-comptable/page.tsx` par la liste en lecture seule, avec recherche, filtre par type, pagination et total. Pas encore de formulaire, d'import ni d'action.

## À faire

- Lire les comptes triés par code, 50 par page.
- Colonnes : Code, Libellé, Type (valeur brute), Actif (« Oui » / « Non »), Actions.
- Recherche sur code ou libellé (`LIKE`), filtre par type, avec les valeurs « vides » au sens PHP (`"0"` ignoré).
- Page demandée : non numérique ou < 1 → 1 ; au-delà du total → dernière page.
- Liens de pagination conservant recherche et filtre, affichés seulement si plus d'une page.
- « Total: N comptes », lien « Réinitialiser ».
- « Modifier » (lien `?edit=<id>`) et « Supprimer » sur toutes les lignes, sans effet pour l'instant (tickets 03 et 04).

## Critères d'acceptation

- [ ] Connecté, la page s'ouvre, le titre contient « Plan Comptable », la liste contient `101000` et « Capital », le formulaire contient `name="code"` (formulaire actif au ticket 02).
- [ ] Les comptes sont triés par code.
- [ ] « Total: N comptes » correspond au seed.
- [ ] Recherche `capital` : seuls les comptes correspondants, total mis à jour.
- [ ] Filtre « Client » : seuls les comptes `customer`.
- [ ] Recherche `0` : ignorée, liste complète.
- [ ] Pagination : 50 lignes par page, liens qui conservent les filtres, `page=999` → dernière page, `page=abc` → page 1.
- [ ] Non connecté, la page redirige vers la connexion.
- [ ] Aucune écriture en base.
