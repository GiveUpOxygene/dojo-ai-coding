# 02 — Consulter une pièce validée

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : rien
**Référence legacy** : `legacy/www/modules/entries/edit.php` (partie `?id=`), `EntriesTest` → `testViewPostedEntry`

## Objectif

Afficher une pièce en lecture seule : en-tête, lignes et totaux, sans aucune action de modification. Le lien « Voir » et le N° de pièce de la liste (ticket 01) y mènent.

## À faire

- `?id=<id>` : titre « Pièce <numéro> », bandeau « Cette écriture a été enregistrée et ne peut plus être modifiée. ».
- Champs grisés en lecture seule : Date, Journal (code), Libellé, N° Pièce.
- Tableau : `#`, Compte (`code - libellé`), Libellé de ligne, Débit et Crédit (affichés seulement si > 0). Pied : totaux de l'en-tête.
- Boutons « Retour à la liste » et « Nouvelle écriture ».
- Id inconnu : flash « Pièce introuvable. » puis redirection vers la liste.
- Le flash de succès « Écriture enregistrée : <numéro> » doit s'afficher ici (utilisé par le ticket 03).

## Critères d'acceptation

- [ ] `?id=2` affiche `VE2026-000001`, les lignes et les totaux (PRD 16).
- [ ] Bandeau de lecture seule présent, aucun bouton de modification ni de suppression (PRD 16).
- [ ] Id inconnu : « Pièce introuvable. » et redirection vers la liste (PRD 17).
- [ ] Non connecté : redirection vers la connexion (PRD 18).
- [ ] Aucune écriture en base.
