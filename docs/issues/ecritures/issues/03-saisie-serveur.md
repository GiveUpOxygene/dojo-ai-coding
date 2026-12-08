# 03 — Saisir une pièce : validation, numérotation et enregistrement

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [02](02-consultation.md) (la redirection après succès mène à la consultation)
**Référence legacy** : `legacy/www/modules/entries/edit.php` (POST sans `id`), `legacy/www/lib/utils.php` (`generate_piece_number`, `validate_double_entry`, `parse_number`, `parse_date`)

## Objectif

Enregistrer une pièce à partir d'un formulaire soumis (sans JavaScript) : en-tête, lignes, validation serveur, numérotation et audit. Les règles de parité (B-ECR-1 à B-ECR-5) sont reproduites ici. Les lignes dynamiques et l'indicateur d'équilibre viennent au ticket 04.

## À faire

- Formulaire : Date (défaut aujourd'hui), Journal (journaux actifs), Libellé, et **quatre lignes** de saisie (Compte, Libellé, Débit, Crédit) pour que la saisie soit possible sans JS ; les lignes à compte vide sont ignorées.
- Validation dans l'ordre du PRD (journal, date, libellé, débit et crédit simultanés, moins de 2 lignes, équilibre tolérance 0.01), messages accumulés (joints par `<br>`, affichés par le ticket 05).
- Journal et comptes : aucune vérification d'existence ni d'état actif côté serveur (B-ECR-3).
- Montants : `parse_number` (virgule ou point, espaces retirés, non numérique → 0) ; négatifs acceptés (B-ECR-4).
- Date : `parse_date` ; date absente ou invalide → chaîne `NULL` stockée, aucun message (B-ECR-5).
- Numéro : prefixe + année du jour du serveur + `next_number` sur 6 chiffres (B-ECR-1) ; `next_number` incrémenté tout de suite, sans transaction.
- Insertion : en-tête (`posted`, totaux, `created_at` et `posted_at`), puis chaque ligne, en autocommit (B-ECR-2).
- Audit `CREATE` / `entries` / id / « Entry created: <numéro> ».
- Succès : flash « Écriture enregistrée : <numéro> », redirection vers `?id=<id>`.

## Critères d'acceptation

- [ ] Deux lignes équilibrées : redirection vers la consultation, flash, numéro `<prefixe><année du jour>-<next_number>`, audit `CREATE`, `next_number` incrémenté (PRD 7).
- [ ] Une ligne sans compte est ignorée, non numérotée ; une seule ligne retenue donne « Une pièce doit avoir au moins 2 lignes. » (PRD 8).
- [ ] Débit et crédit simultanés : « Ligne N : une ligne ne peut avoir à la fois un débit et un crédit. » (PRD 9).
- [ ] Déséquilibre > 0.01 : « La pièce n'est pas équilibrée (débit != crédit). » (PRD 10).
- [ ] Montant négatif accepté (PRD 13).
- [ ] Date invalide acceptée et stockée `NULL` (PRD 14).
- [ ] Journal ou compte inactif accepté par un POST forcé (PRD 15).
- [ ] Erreur : pas de redirection, aucune écriture en base.
