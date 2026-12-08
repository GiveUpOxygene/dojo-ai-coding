# 02 — Créer un compte

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-liste.md)
**Référence legacy** : `legacy/www/modules/setup/accounts.php` (action `create`), `SetupTest` → `testAccountsPageHasCreateForm`

## Objectif

Ajouter le formulaire de création, avec saisie, validation, message de succès et audit `CREATE`.

## À faire

- Formulaire en haut de la page, titre « Nouveau compte » : Code *, Libellé *, Type (Général, Client, Fournisseur), Actif (cochée par défaut). Bouton « Créer ».
- Saisie serveur : code et libellé avec espaces coupés, **pas de majuscules**. Type repris tel quel, sans validation. Actif = 1 si coché.
- Validation dans l'ordre (code vide, libellé vide au sens PHP, code déjà utilisé), messages joints dans un bandeau.
- En cas d'erreur : pas de redirection, pas de reprise de saisie (B-PLC-1).
- Insertion et audit `CREATE` / `accounts` / id / « Account <code> created », dans une transaction.
- Succès : « Compte créé. », redirection vers la liste.

## Critères d'acceptation

- [ ] Créer `TEST1` / « Compte test » : « Compte créé. », ligne présente, audit `CREATE` présent.
- [ ] `  t2  ` est enregistré en `t2` (pas de majuscules), libellé coupé.
- [ ] Code vide, libellé vide, code `101000` déjà utilisé : messages exacts, joints, rien écrit.
- [ ] Code `"0"` : traité comme vide.
- [ ] Après une erreur, le formulaire est vide (B-PLC-1).
- [ ] Une ligne d'audit `CREATE` existe après une création réussie, aucune après une erreur.
