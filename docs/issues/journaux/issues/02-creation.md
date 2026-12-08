# 02 — Créer un journal

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-liste.md)
**Référence legacy** : `legacy/www/modules/setup/journals.php` (action `create`)

## Objectif

Ajouter le formulaire de création, avec normalisation, validation, message de succès et audit `CREATE`.

## À faire

- Formulaire en haut de la page, titre « Nouveau journal », champs dans l'ordre du PRD (Code *, Libellé *, Préfixe séquence *, Prochain numéro, Actif). Aide « (ex: VE, AC, BK, OD) ». `maxlength="10"` sur code et préfixe. Case « Actif » cochée par défaut. Bouton « Créer ».
- Normalisation serveur : code et préfixe sans espaces aux extrémités, en majuscules ; libellé sans espaces aux extrémités ; prochain numéro ramené à 1 si < 1 ou non numérique ; actif = 1 si coché, 0 sinon.
- Validation dans l'ordre (code, libellé, préfixe, code déjà utilisé), messages joints dans un bandeau.
- En cas d'erreur : pas de redirection, pas de reprise de saisie (B-JRN-1, à reproduire).
- Insertion, puis audit `CREATE` / `journals` / id / « Journal <CODE> created », dans une transaction.
- Succès : « Journal créé. », redirection vers la liste.

## Critères d'acceptation

- [ ] Créer le journal `ce` (libellé « Test ») : message « Journal créé. », la ligne apparaît, audit `CREATE` présent.
- [ ] `  ce  ` et préfixe `  ce ` sont enregistrés en `CE` ; le libellé `  Test  ` en `Test`.
- [ ] Prochain numéro 0 ou non numérique : enregistré comme 1.
- [ ] Code vide, libellé vide, préfixe vide, ou code déjà utilisé : les messages exacts s'affichent, joints, rien n'est écrit.
- [ ] Après une erreur, le formulaire est vide (B-JRN-1).
- [ ] Une ligne d'audit `CREATE` existe après une création réussie, aucune après une erreur.
