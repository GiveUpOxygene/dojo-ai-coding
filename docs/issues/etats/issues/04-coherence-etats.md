# 04 — Cohérence entre les états et vérification de parité

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-journal.md), [02](02-grand-livre.md), [03](03-balance.md)
**Référence legacy** : `legacy/tests/functional/ReportsTest.php` (contenu des pages), B-ETA-1 et B-ETA-2 dans `docs/issues/bugs-legacy.md`

## Objectif

Vérifier que les trois états donnent les résultats attendus sur les mêmes données, y compris dans les deux cas reproduits (pièce orpheline, montants négatifs), et que les écarts sont bien ceux consignés, ni plus ni moins.

## À faire

- Écrire la procédure de test de parité : seed standard, puis pièces de test (une pièce orpheline B-ECR-2, une ligne à montant négatif B-ECR-4), vérifiées par SQL.
- Vérifier que le journal compte l'orpheline et que le grand livre et la balance ne la comptent pas (B-ETA-1).
- Vérifier qu'un compte aux seuls montants négatifs manque dans la balance mais apparaît dans le grand livre (B-ETA-2).
- Nettoyer les données de test (écritures en `draft` pour suppression, audits, compteurs) et consigner le résultat dans le ticket.

## Critères d'acceptation

- [ ] Procédure de test écrite et reproductible (PRD 2 à 11).
- [ ] Pièce orpheline : présente dans le journal (« Nb Pièces », totaux), absente du grand livre et de la balance (PRD 11, B-ETA-1).
- [ ] Compte aux seuls négatifs : absent de la balance, présent dans le grand livre (PRD 10, B-ETA-2).
- [ ] Sur le seed seul, les totaux des trois états concordent (journal = grand livre = balance pour les débits et crédits).
- [ ] Données de test supprimées, base revenue à son état initial.

## Résultat (exécution du 8 décembre 2026)

Procédure complète dans [../PARITE.md](../PARITE.md), exécutée sur le serveur de production (curl) :

- Étape 0 : journal, grand livre et balance à 23 945,00 EUR ; « Balance équilibrée ». Conforme.
- Étape 1 (B-ETA-1) : journal à 9 pièces et 1 023 945,00 EUR, pièce ORPH-TEST présente ; grand livre et balance inchangés (23 945,00 EUR), ORPH-TEST absente. Conforme.
- Étape 2 (B-ETA-2) : compte 120000 absent de la balance, présent dans le grand livre ; « Attention : écart de 50,00 EUR ». Conforme.
- Étape 3 : lignes de la base à 23 895 en débit et en crédit (23 945 − 50). Conforme.
- Étape 4 : 8 écritures, 19 lignes, 1 audit : état initial retrouvé.

Écarts avec le legacy : aucun constaté, les deux bugs sont reproduits tels que consignés.
