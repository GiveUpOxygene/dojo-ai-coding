# 04 — Saisie interactive : lignes dynamiques et équilibre en direct

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [03](03-saisie-serveur.md)
**Référence legacy** : `legacy/www/assets/js/app.js` (totaux, équilibre, ajout et suppression de lignes, renumérotation)

## Objectif

Remplacer les quatre lignes fixes du ticket 03 par une saisie dynamique (composant client), avec totaux et indicateur d'équilibre recalculés à chaque saisie. Le serveur reste seul juge.

## À faire

- Deux lignes ajoutées au chargement (le legacy appelle `addEntryLine()` deux fois).
- « + Ajouter ligne » ajoute une ligne ; « X » supprime une ligne, seulement s'il en reste plus d'une.
- Renumérotation après suppression.
- Totaux débit et crédit recalculés à chaque saisie, deux décimales, avec lecture `parseFloat()` (B-ECR-7).
- Indicateur : « Equilibre » si écart ≤ 0.01, sinon « Ecart: X » (sans accent).
- Les noms de champs restent les mêmes côté serveur que le ticket 03.

## Critères d'acceptation

- [ ] Au chargement, deux lignes sont présentes ; « X » ne supprime pas la dernière (PRD 19).
- [ ] Ajout et suppression de lignes, renumérotation (PRD 19).
- [ ] Totaux et indicateur mis à jour à chaque saisie ; libellés « Equilibre » et « Ecart: X » (PRD 19).
- [ ] Enregistrement d'une pièce saisie dynamiquement : même résultat que le ticket 03 (PRD 7).

## Dépendances

Ce ticket et le [ticket 05](05-erreurs-saisie.md) ne se touchent pas : ils peuvent avancer en parallèle une fois le ticket 03 fusionné.
