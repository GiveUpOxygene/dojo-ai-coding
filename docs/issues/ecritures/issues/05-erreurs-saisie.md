# 05 — Erreurs de saisie : affichage, saisie perdue et montant trop élevé

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [03](03-saisie-serveur.md)
**Référence legacy** : `legacy/www/modules/entries/edit.php` (flash d'erreur, `implode('<br>')`), `legacy/sql/03_triggers.sql` (`trg_round_entry_line_insert`), `legacy/www/lib/db.php` (`db_query` → `die`)

## Objectif

Reproduire l'affichage des erreurs du legacy, la perte de saisie après erreur, et le cas du montant supérieur à 999999.99 (pièce orpheline).

## À faire

- Messages accumulés, joints par le texte `<br>` affiché tel quel (B-ECR-6).
- Après une erreur de validation : pas de redirection, formulaire ré-affiché vide (date du jour, journal, libellé, lignes vides ; B-PLC-1 et B-USR-1).
- Montant > 999999.99 sur une ligne : l'en-tête reste en base sans lignes, `next_number` reste consommé (B-ECR-2) ; la page affiche une erreur brute contenant le texte du trigger « Montant trop eleve (max 999999.99) ».
- Affichage : « SQL Error: <message> » puis « Query: <requête> » en texte brut, dans le formulaire (et non sur une page d'erreur dédiée) ; le message contient la phrase du trigger.

## Critères d'acceptation

- [ ] Plusieurs erreurs affichées ensemble, séparées par `<br>` littéral visible (PRD 11).
- [ ] Après erreur : pas de redirection, formulaire vide (PRD 11).
- [ ] Montant 1000000 sur une ligne : erreur affichée, en-tête orphelin en base sans lignes, `next_number` consommé (PRD 12).
- [ ] Après l'erreur SQL, la pièce « Montant trop eleve » existe dans la liste, sans lignes, avec un numéro consommé (B-ECR-2).
