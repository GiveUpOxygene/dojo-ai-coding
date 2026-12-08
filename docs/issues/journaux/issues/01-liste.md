# 01 — Afficher la liste des journaux

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien (le PRD est la seule prérequis)
**Référence legacy** : `legacy/www/modules/setup/journals.php` (partie liste), `SetupTest` → `testJournalsPageLoads`, `testJournalsPageShowsJournals`

## Objectif

Remplacer le `StubPage` de `modern/src/app/(app)/admin/journaux/page.tsx` par la liste en lecture seule, avec la note de bas de page. Pas encore de formulaire ni d'action.

## À faire

- Lire les journaux depuis SQLite, triés par code.
- Colonnes : Code (en gras), Libellé, Préfixe, Prochain N°, Nb écritures, Actif (« Oui » / « Non »), Actions.
- Nb écritures : compte des lignes `entries` où `journal_id` = le journal.
- Chaque ligne a « Modifier » (lien `?edit=<id>`, sans effet pour l'instant). « Supprimer » est affiché seulement si le journal n'a aucune écriture (bouton sans effet pour l'instant, ticket 04).
- Note de bas de page, texte exact du PRD.

## Critères d'acceptation

- [ ] Connecté, la page s'ouvre, le titre contient « Journaux », la liste contient `VE` et « Journal des Ventes ».
- [ ] Le formulaire contient les champs `code`, `label`, `sequence_prefix`, `next_number`, `is_active` (formulaire actif au ticket 02).
- [ ] Les journaux sont triés AC, BK, OD, VE.
- [ ] Les colonnes affichent les bonnes valeurs ; « Oui » pour les journaux actifs.
- [ ] La note de bas de page est présente.
- [ ] Non connecté, la page redirige vers la connexion.
- [ ] Aucune écriture en base.
