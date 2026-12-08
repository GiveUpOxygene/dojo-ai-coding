# PRD — Page « Journaux » (gestion des journaux)

## Référence legacy

- Page : `legacy/www/modules/setup/journals.php` (menu : Admin → Journaux)
- Tests de référence : `legacy/tests/functional/SetupTest.php` (section « Journals »)
- Numérotation et filtre « actif » (hors périmètre de cette page, utilisés par la saisie d'écritures) : `legacy/www/lib/utils.php`
- Cible moderne : `modern/src/app/(app)/admin/journaux/page.tsx` (aujourd'hui un `StubPage`)

## Objectif

Permettre à un utilisateur connecté de lister les journaux, en créer, en modifier et en supprimer. La page moderne reproduit le legacy à l'identique, écran par écran, selon les décisions de cadrage du plan de migration.

## Périmètre

**Dans le périmètre**

- Liste des journaux, triés par code, avec : Code, Libellé, Préfixe, Prochain N°, Nb écritures, Actif, Actions.
- Création d'un journal.
- Modification de tous les champs.
- Suppression, avec l'interdit du legacy (journal utilisé par des écritures).
- Validation, normalisation, messages, audit et note de bas de page identiques au legacy.

**Hors périmètre**

- Effet réel du champ « Actif » sur la saisie d'écritures (filtre dans `legacy/www/lib/utils.php`) : traité avec la page Écritures. Ici, le champ est stocké et affiché, sans effet.
- Numérotation effective des pièces (`generate_piece_number`) : traitée avec la page Écritures. Ici, `next_number` est seulement saisi et affiché.
- Gestion des rôles : aucun rôle dans le legacy (décision de cadrage).
- Correction des bugs legacy : on reproduit, on consigne dans `docs/issues/bugs-legacy.md`.

## Règles de gestion

### Liste

- Tous les journaux, triés par code (ordre SQL `ORDER BY code`, comme le legacy).
- Colonnes : Code (en gras), Libellé, Préfixe, Prochain N°, Nb écritures (compte de `entries` où `journal_id` = le journal), Actif (« Oui » ou « Non »), Actions.
- Chaque ligne a « Modifier » (lien vers `?edit=<id>`). « Supprimer » est affiché seulement si le journal n'a aucune écriture.
- Note en bas de page, texte exact : « Note : Le format des numéros de pièce est : PRÉFIXE + ANNÉE + '-' + NUMÉRO (ex : VE2024-000001) ».

### Formulaire (création et modification)

- Un seul formulaire, en haut de la page, avec un titre selon le mode : « Nouveau journal » (création) ou « Modifier le journal » (édition).
- Champs, dans cet ordre :
  - **Code *** : texte, `maxlength="10"`, aide « (ex: VE, AC, BK, OD) ».
  - **Libellé *** : texte.
  - **Préfixe séquence *** : texte, `maxlength="10"`.
  - **Prochain numéro** : nombre, minimum 1, valeur par défaut 1.
  - **Actif** : case à cocher, cochée par défaut à la création, reflète la valeur en base à l'édition.
- Bouton « Créer » en création, « Mettre à jour » en édition. En édition, un lien « Annuler » revient à la liste.
- **Mode édition** : « Modifier » recharge la même page avec `?edit=<id>`, le formulaire est pré-rempli. Un id inconnu retombe en création, comme le legacy.

### Normalisation (côté serveur, avant validation)

- **Code** : suppression des espaces en début et fin, puis mise en majuscules. Pas de contrôle de longueur côté serveur (seul le `maxlength` du formulaire limite la saisie).
- **Préfixe** : suppression des espaces, puis mise en majuscules. Pas de contrôle de longueur côté serveur.
- **Libellé** : suppression des espaces en début et fin seulement, sans mise en majuscules.
- **Prochain numéro** : entier ; si la valeur est inférieure à 1, elle devient 1. Une valeur non numérique devient 1.
- **Actif** : coché = 1, sinon 0.

### Validation (dans l'ordre, tous les messages affichés)

1. Code vide (après normalisation) → « Le code est obligatoire. »
2. Libellé vide → « Le libellé est obligatoire. »
3. Préfixe vide → « Le préfixe est obligatoire. »
4. Code déjà utilisé par un **autre** journal → « Ce code de journal existe déjà. »

Les messages sont joints par un espace dans un seul bandeau d'erreur.

**Après une erreur** : pas de redirection. La page est réaffichée avec le bandeau, et le formulaire ne reprend **pas** la saisie (il est vide à la création, relu depuis la base à l'édition). C'est le même comportement que B-USR-1 : voir `docs/issues/bugs-legacy.md` (B-JRN-1).

### Enregistrement

- **Création** : insertion, message « Journal créé. », audit `CREATE` / `journals` / id / « Journal <CODE> created » (code normalisé).
- **Modification** : mise à jour de tous les champs, message « Journal mis à jour. », audit `UPDATE` / `journals` / id / « Journal <CODE> updated ». Redirection vers la liste après succès.

### Suppression

- Bouton « Supprimer » (avec confirmation « Supprimer ce journal ? ») affiché seulement si le journal n'a aucune écriture.
- Côté serveur, le contrôle est refait : si le journal contient au moins une écriture, erreur « Impossible de supprimer : ce journal contient des écritures. » et rien n'est supprimé.
- Sinon, suppression, audit `DELETE` / `journals` / id / « Journal deleted », message « Journal supprimé. », redirection vers la liste.

## Critères d'acceptation

Vérifiés sur la page moderne, avec le seed standard (VE, AC, BK, OD).

1. **Affichage** — La page s'ouvre, le titre contient « Journaux », la liste contient `VE` et « Journal des Ventes », le formulaire contient les champs `code`, `label`, `sequence_prefix`, `next_number`, `is_active`. *(équivalent de `testJournalsPageLoads`, `testJournalsPageShowsJournals`)*
2. **Ordre** — Les journaux sont triés par code : AC, BK, OD, VE.
3. **Colonnes** — Chaque ligne affiche le code, le libellé, le préfixe, le prochain numéro, le nombre d'écritures (0 pour les seeds), « Oui » pour un journal actif.
4. **Note de bas de page** — Le texte exact est affiché.
5. **Création** — Créer le journal `ce` (libellé « Test ») : message « Journal créé. », la ligne apparaît, l'audit `CREATE` existe.
6. **Normalisation** — Saisir le code `  ce  ` et le préfixe `  ce ` : le journal est enregistré en `CE` et préfixe `CE`. Le libellé `  Test  ` est enregistré en `Test`.
7. **Prochain numéro** — Saisir 0 : enregistré comme 1. Saisir une valeur non numérique : enregistré comme 1.
8. **Actif** — Décocher la case : la ligne affiche « Non ».
9. **Validation** — Code vide, libellé vide, préfixe vide, ou code déjà utilisé : les messages exacts s'affichent, joints dans un seul bandeau, et rien n'est écrit.
10. **Perte de saisie** — Après une erreur, le formulaire ne reprend pas la saisie (B-JRN-1).
11. **Modification** — « Modifier » ouvre `?edit=<id>` avec le titre « Modifier le journal », le formulaire pré-rempli, le bouton « Mettre à jour » et le lien « Annuler ». Après enregistrement : message « Journal mis à jour. », audit `UPDATE` existe.
12. **Édition en conflit de code** — Renommer un journal vers le code d'un autre : « Ce code de journal existe déjà. ». Garder son propre code ne produit pas d'erreur.
13. **Suppression autorisée** — Supprimer un journal sans écriture : « Journal supprimé. », la ligne disparaît, l'audit `DELETE` existe.
14. **Suppression interdite** — Le bouton « Supprimer » n'est pas affiché pour VE, AC, BK ou OD dès qu'ils ont des écritures ; un POST forcé affiche « Impossible de supprimer : ce journal contient des écritures. » et ne supprime rien.
15. **Accès** — Non connecté, la page redirige vers la connexion.

## Bugs legacy à consigner (non corrigés)

- **B-JRN-1** : après une erreur de validation, le formulaire ne reprend pas la saisie. Même mécanisme que B-USR-1.
- **B-JRN-2** : à la modification et à la suppression, l'existence de l'id n'est pas vérifiée. Avec un id inexistant, la requête ne touche aucune ligne, mais l'audit est écrit et le message de succès s'affiche. Même cause que B-USR-2 et B-USR-3.
- **B-JRN-3** : `next_number` n'est pas contrôlé contre les pièces existantes : revenir à 1 sur un journal ayant déjà des pièces peut produire des numéros en double (effet visible à la saisie d'écritures). À consigner, à traiter avec la page Écritures.

## Notes d'implémentation (non contractuelles)

- Le modèle de la page Utilisateurs (`modern/src/app/(app)/admin/utilisateurs/`) sert de référence : server action à état pour la validation sans redirection, formulaire client avec `key` selon le mode, suppression avec confirmation, messages par code de succès et d'erreur.
- Les lignes `node:sqlite` n'ont pas de prototype : copier en objet simple avant de les passer à un composant client (voir `getUser` dans `modern/src/lib/users.ts`).
- Le schéma `journals` et `entries` est partagé avec le legacy. Le trigger `trg_protect_posted_entries` interdit de supprimer une écriture validée : ne pas tenter de contourner ce trigger dans les tests.
