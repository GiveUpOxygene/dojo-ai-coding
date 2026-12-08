# PRD — Page « Écritures » (saisie, liste et consultation des pièces)

## Référence legacy

- Liste : `legacy/www/modules/entries/list.php`
- Saisie et consultation : `legacy/www/modules/entries/edit.php` (sans `id` = saisie, avec `id` = consultation)
- Numérotation, journaux actifs, équilibre, parsing : `legacy/www/lib/utils.php` (`generate_piece_number`, `get_journals`, `get_accounts`, `validate_double_entry`, `parse_number`, `parse_date`)
- Interactivité de la saisie : `legacy/www/assets/js/app.js` (totaux, équilibre, lignes)
- Triggers : `legacy/sql/03_triggers.sql` (`trg_round_entry_line_*`, `trg_protect_posted_entries`)
- Tests de référence : `legacy/tests/functional/EntriesTest.php` (liste, filtre journal, bouton « Nouvelle écriture », saisie vide, consultation de `id=2` → `VE2026-000001`)
- Cible moderne : `modern/src/app/(app)/ecritures/` (aujourd'hui des pages stub : `/ecritures`, `/ecritures/nouvelle`)

## Objectif

Permettre à un utilisateur connecté de lister les écritures (filtres journal et recherche, pagination), de saisir une pièce équilibrée et de consulter une pièce validée. Les écritures validées ne se modifient pas et ne se suppriment pas : c'est le comportement du legacy, reproduit tel quel.

## Périmètre

**Dans le périmètre**

- Liste des écritures avec filtres, pagination et total.
- Saisie d'une pièce (en-tête et lignes), avec validation serveur et numérotation.
- Consultation d'une pièce validée (lecture seule).

**Hors périmètre**

- Modification et suppression d'une écriture : aucune, comme le legacy.
- Correction des bugs legacy : on reproduit, on consigne dans `docs/issues/bugs-legacy.md`.
- Gestion des rôles : aucun rôle dans le legacy (décision de cadrage).
- Les états (Grand livre, Balance, Journal) : page suivante, qui lit les écritures créées ici.

## Règles de gestion

### Liste

- **Tri** : date d'écriture décroissante, puis id décroissant.
- **Pagination** : 30 lignes par page. Liens conservant les filtres. Page demandée non numérique ou < 1 → 1 ; au-delà du total → dernière page (`paginate()` du legacy).
- **Filtre journal** : liste déroulante « Tous » + les **journaux actifs seulement** (`get_journals()` par défaut). Un journal inactif ne peut donc pas être choisi dans le filtre, même s'il a des écritures (limite de parité, pas un bug à corriger). La valeur `"0"` est ignorée (`if ($journal_id)`).
- **Recherche** : texte cherché dans le libellé **ou** le numéro de pièce (`LIKE '%…%'`). La valeur `"0"` est ignorée (`if ($search)`).
- **Colonnes** : Date (`dd/mm/yyyy`), Journal (code), N° Pièce (lien vers la consultation), Libellé, Débit et Crédit (totaux de la pièce, format monétaire), Créé par (nom d'utilisateur ; vide si l'utilisateur a été supprimé), Actions « Voir ».
- **Vide** : « Aucune écriture trouvée. ».
- **Total** : « Total : N écritures » sous le tableau.
- **Bouton** « Nouvelle écriture » en haut de liste.

### Saisie

- **En-tête** : Date (défaut : aujourd'hui), Journal (liste des journaux actifs, premier choix « -- Choisir -- »), Libellé. Tous obligatoires en intention (voir validation).
- **Lignes** : dynamiques (voir ci-dessous). Chaque ligne : Compte (liste des comptes actifs, « -- » par défaut), Libellé de ligne (texte libre), Débit, Crédit (saisie décimale, virgule ou point acceptés, espaces retirés, valeur non numérique → 0).
- **Interactivité** (client) :
  - deux lignes sont ajoutées au chargement (le legacy appelle `addEntryLine()` deux fois) ;
  - « + Ajouter ligne » ajoute une ligne ; « X » supprime une ligne, seulement s'il en reste plus d'une ;
  - les lignes sont renumérotées après suppression ;
  - les totaux débit et crédit sont recalculés à chaque saisie, avec deux décimales, en lisant les montants comme `parseFloat()` (B-ECR-7) ;
  - l'indicateur d'équilibre affiche « Equilibre » si l'écart est ≤ 0.01, sinon « Ecart: X » (libellés sans accent, comme le legacy). Indicatif : le serveur reste seul juge.
- **Bouton** « Enregistrer ».

### Validation (côté serveur, dans l'ordre, tous les messages accumulés)

1. Journal : identifiant à 0 (non numérique ou vide) → « Le journal est obligatoire. ».
2. Date : voir B-ECR-5 (le contrôle ne se déclenche jamais, le legacy l'a rendu inopérant).
3. Libellé vide (au sens PHP, `"0"` compte comme vide) → « Le libellé est obligatoire. ».
4. Lignes : une ligne dont le compte vaut 0 (non numérique ou vide) est **ignorée** et ne reçoit pas de numéro de ligne. Pour chaque ligne retenue, si débit > 0 **et** crédit > 0 → « Ligne N : une ligne ne peut avoir à la fois un débit et un crédit. » (N = numéro de ligne retenu). Les montants négatifs sont acceptés (voir B-ECR-4).
5. Moins de 2 lignes retenues → « Une pièce doit avoir au moins 2 lignes. ».
6. Équilibre : écart absolu entre total débit et total crédit (toutes lignes retenues, y compris celles en erreur) > 0.01 → « La pièce n'est pas équilibrée (débit != crédit). ». Ce contrôle est aussi évalué sans ligne, donc les messages 5 et 6 peuvent sortir ensemble.

Messages joints par `<br>` (voir B-ECR-6). **Après une erreur** : pas de redirection, la page se ré-affiche vide (date du jour, journal et libellé vides, aucune ligne), même mécanisme que B-PLC-1 et B-USR-1.

### Numérotation et enregistrement

- **Numéro de pièce** : `prefixe` du journal + année du **jour du serveur** (pas la date de l'écriture) + `-` + `next_number` sur 6 chiffres (`000001`). Voir B-ECR-1.
- **Incrément** : `next_number` est incrémenté juste après la lecture du numéro, sans transaction. Il n'est pas remis en arrière si l'insertion échoue (voir B-ECR-2).
- **Insertion** : l'en-tête est inséré d'abord (`status` = `posted`, `total_debit` et `total_credit` calculés, `created_at` et `posted_at` = maintenant), puis chaque ligne, en autocommit, sans transaction.
- **Audit** : `CREATE` / `entries` / id / « Entry created: <numéro de pièce> ».
- **Succès** : flash « Écriture enregistrée : <numéro> », redirection vers la consultation de la pièce.

### Consultation (`?id=<id>`)

- Titre : « Pièce <numéro> ».
- Bandeau : « Cette écriture a été enregistrée et ne peut plus être modifiée. ».
- Champs grisés en lecture seule : Date, Journal (code), Libellé, N° Pièce.
- Tableau des lignes : `#`, Compte (`code - libellé`), Libellé de ligne, Débit et Crédit (affichés seulement si > 0). Pied : Total débit et total crédit de l'en-tête.
- Boutons : « Retour à la liste », « Nouvelle écriture ».
- Id inconnu : flash « Pièce introuvable. » puis redirection vers la liste.
- Aucun bouton de modification ni de suppression.

## Critères d'acceptation

Vérifiés sur la page moderne, avec le seed standard.

1. **Liste** — La page s'ouvre, la liste contient `VE2026-000001`, « Total : N écritures » correspond au seed.
2. **Tri** — Les écritures sont triées par date décroissante, puis par id décroissant.
3. **Filtre journal** — Filtrer sur VE : seules les pièces VE sont listées. Le filtre « 0 » est ignoré.
4. **Recherche** — Chercher un libellé ou un numéro de pièce : seules les pièces correspondantes sont listées. Chercher « 0 » : ignoré.
5. **Pagination** — Plus de 30 écritures : 30 lignes par page, liens conservant les filtres, `page=999` → dernière page, `page=abc` → page 1.
6. **Liste vide** — Un filtre sans résultat affiche « Aucune écriture trouvée. ».
7. **Saisie équilibrée** — Deux lignes équilibrées, journal et libellé renseignés : redirection vers la consultation, bandeau « Écriture enregistrée : <numéro> », numéro `<prefixe><année du jour>-<next_number>`, audit `CREATE` présent, `next_number` incrémenté.
8. **Lignes ignorées** — Une ligne sans compte n'est pas comptée ni numérotée ; une pièce avec une seule ligne retenue donne « Une pièce doit avoir au moins 2 lignes. ».
9. **Débit et crédit simultanés** — Une ligne avec les deux montants > 0 : « Ligne N : une ligne ne peut avoir à la fois un débit et un crédit. ».
10. **Déséquilibre** — Totaux différents de plus de 0.01 : « La pièce n'est pas équilibrée (débit != crédit). ».
11. **Erreurs accumulées** — Plusieurs erreurs sortent ensemble, jointes par `<br>` (texte visible), sans redirection ; la page se ré-affiche vide (B-PLC-1 / B-USR-1).
12. **Montant trop élevé** — Une ligne au-dessus de 999999.99 : une erreur SQL affichée, l'en-tête reste en base sans lignes, `next_number` est consommé (B-ECR-2).
13. **Montant négatif** — Un débit négatif est accepté (B-ECR-4).
14. **Date invalide** — Une date absente ou mal formée est acceptée et stockée comme la chaîne `NULL` (B-ECR-5).
15. **Journal ou compte inactif** — Un POST forcé avec un journal ou un compte inactif est accepté (B-ECR-3).
16. **Consultation** — `?id=2` affiche `VE2026-000001`, les lignes et les totaux ; le bandeau de lecture seule est présent ; aucun bouton de modification.
17. **Id inconnu** — `?id=<inconnu>` affiche « Pièce introuvable. » et redirige vers la liste.
18. **Accès** — Non connecté, la page redirige vers la connexion.
19. **Interactivité** — Ajout et suppression de lignes, totaux et indicateur d'équilibre mis à jour à chaque saisie, libellés « Equilibre » et « Ecart: X ».

## Bugs legacy à consigner (non corrigés)

- **B-ECR-1** : l'année du numéro de pièce est celle du serveur à la saisie, pas celle de l'écriture. Une écriture datée 2025 saisie en 2026 reçoit `…2026-…`.
- **B-ECR-2** : l'en-tête est inséré sans transaction avant les lignes. Une ligne rejetée (montant > 999999.99) laisse une pièce sans lignes et un `next_number` consommé. La page affiche l'erreur SQL brute.
- **B-ECR-3** : le serveur ne vérifie ni l'existence ni l'état actif du journal et des comptes. Le champ « Actif » n'a d'effet que sur les listes du formulaire.
- **B-ECR-4** : les montants négatifs sont acceptés (contrôle `> 0` seulement sur le débit et le crédit simultanés).
- **B-ECR-5** : `db_escape(null)` renvoie la chaîne `'NULL'` : une date absente ou invalide est acceptée et stockée comme `NULL`, et « La date est obligatoire. » ne se déclenche jamais.
- **B-ECR-6** : les messages d'erreur sont joints par `<br>` puis échappés : le texte `<br>` apparaît à l'écran.
- **B-ECR-7** : l'indicateur d'équilibre et les totaux du formulaire lisent les montants avec `parseFloat()` (la virgule arrête la lecture : `1,5` vaut 1), alors que le serveur lit `1,5` comme 1.5. Le total affiché peut donc différer de ce qui est enregistré.

Le mécanisme « formulaire vidé après erreur » reprend B-PLC-1 et B-USR-1 (pas de nouveau numéro).

## Notes d'implémentation (non contractuelles)

- Les pages stub `/ecritures` et `/ecritures/nouvelle` existent déjà. La consultation peut suivre le modèle `?id=` du legacy, comme les pages Journaux et Plan comptable.
- Modèles de référence : le formulaire à état (`useActionState`) et le bouton de suppression de la page Plan comptable ; l'insertion en transaction de `lib/accounts.ts` ne doit pas être reprise pour la saisie, puisque le legacy n'en utilise pas (B-ECR-2).
- Les lignes dynamiques sont un composant client ; le serveur reste seul juge de l'équilibre.
- Les dates sont stockées en UTC, sans conversion d'affichage (comme les autres pages).
