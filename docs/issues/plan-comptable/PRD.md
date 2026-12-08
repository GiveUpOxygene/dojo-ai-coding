# PRD — Page « Plan comptable » (gestion des comptes)

## Référence legacy

- Page : `legacy/www/modules/setup/accounts.php` (menu : Admin → Plan comptable)
- Tests de référence : `legacy/tests/functional/SetupTest.php` (section « Chart of Accounts »)
- Pagination : `paginate()` et `pagination_links()` dans `legacy/www/lib/utils.php`
- Tables : `accounts` (schéma partagé avec le legacy), `entry_lines` (contrôle de suppression)
- Cible moderne : `modern/src/app/(app)/admin/plan-comptable/page.tsx` (aujourd'hui un `StubPage`)

## Objectif

Permettre à un utilisateur connecté de consulter le plan comptable (recherche, filtre par type, pagination), d'ajouter, modifier et supprimer des comptes, et d'importer un fichier CSV. La page moderne reproduit le legacy à l'identique, écran par écran, selon les décisions de cadrage du plan de migration.

## Périmètre

**Dans le périmètre**

- Liste des comptes, triés par code, avec recherche, filtre par type, pagination de 50 lignes et total.
- Création, modification et suppression d'un compte.
- Import CSV (création et mise à jour par code).
- Validation, messages, audit et libellés identiques au legacy.

**Hors périmètre**

- Gestion des rôles : aucun rôle dans le legacy (décision de cadrage).
- Correction des bugs legacy : on reproduit, on consigne dans `docs/issues/bugs-legacy.md`.
- Usage réel des comptes dans la saisie d'écritures : traité avec la page Écritures. Ici, la suppression se contrôle seulement sur `entry_lines`.

## Règles de gestion

### Liste

- Colonnes : Code, Libellé, Type, Actif, Actions.
- **Type** : la valeur brute est affichée (`general`, `customer`, `vendor`), sans traduction.
- **Actif** : « Oui » ou « Non ».
- **Tri** : par code.
- **Recherche** : texte saisi, cherché dans le code **ou** le libellé (`LIKE '%…%'`). Champ « Recherche » avec l'aide « Code ou libellé ».
- **Filtre Type** : « Tous » (vide), « Général » (`general`), « Client » (`customer`), « Fournisseur » (`vendor`).
- **Valeurs « vides » au sens PHP** : une recherche ou un type égal à `"0"` est ignoré (comme `if ($search)` et `if ($type_filter)` dans le legacy).
- **Pagination** : 50 lignes par page. Page demandée non numérique ou < 1 : page 1. Page demandée > nombre de pages : dernière page.
- **Liens de pagination** : affichés seulement si plus d'une page. Ils conservent la recherche et le filtre. Ordre : « Précédent », numéros de page (page courante en texte, les autres en liens), « Suivant ».
- **Total** : « Total: N comptes » sous le tableau (N = nombre de comptes correspondant aux filtres).
- **Réinitialiser** : lien qui vide recherche et filtre.
- **Actions** : « Modifier » (lien `?edit=<id>`) et « Supprimer » sur **toutes** les lignes, sans condition (le contrôle est côté serveur).

### Formulaire (création et modification)

- Titre : « Nouveau compte » (création) ou « Modifier le compte » (édition).
- Champs : **Code *** (texte), **Libellé *** (texte), **Type** (liste : Général `general`, Client `customer`, Fournisseur `vendor`), **Actif** (case cochée par défaut à la création, reflète la base à l'édition).
- Bouton « Créer » ou « Mettre à jour ». En édition, lien « Annuler » vers la liste sans filtre.
- Édition : `?edit=<id>` recharge la même page, formulaire pré-rempli. Id inconnu : création.

### Saisie (côté serveur)

- **Code** : espaces coupés aux extrémités. **Pas** de passage en majuscules, pas de limite de longueur.
- **Libellé** : espaces coupés aux extrémités.
- **Type** : repris tel quel depuis le formulaire, **sans validation** serveur.
- **Actif** : 1 si coché, 0 sinon.

### Validation (dans l'ordre, tous les messages affichés)

1. Code vide (au sens PHP, donc `"0"` compte comme vide) → « Le code est obligatoire. »
2. Libellé vide (au sens PHP) → « Le libellé est obligatoire. »
3. Code déjà utilisé par un **autre** compte → « Ce code de compte existe déjà. »

Messages joints par un espace, dans un seul bandeau. **Après une erreur** : pas de redirection, la saisie n'est pas reprise (formulaire vide à la création, relu depuis la base à l'édition). Même comportement que B-USR-1 : voir B-PLC-1.

### Enregistrement

- **Création** : message « Compte créé. », audit `CREATE` / `accounts` / id / « Account <code> created ». Redirection vers la liste.
- **Modification** : tous les champs mis à jour, message « Compte mis à jour. », audit `UPDATE` / `accounts` / id / « Account <code> updated ». Redirection vers la liste.

### Suppression

- Côté serveur : si le compte est utilisé dans au moins une ligne d'écriture (`entry_lines.account_id`), erreur « Impossible de supprimer : ce compte est utilisé dans des écritures. », rien supprimé, aucun audit.
- Sinon : suppression, audit `DELETE` / `accounts` / id / « Account deleted », message « Compte supprimé. ». Redirection vers la liste.

### Import CSV

- Formulaire en bas de la page : champ fichier (`.csv`), bouton « Importer », aide « (Format: code;libelle;type;actif) ».
- Si le fichier est absent ou en erreur d'upload : « Erreur lors de l'upload du fichier. », rien n'est importé.
- Lecture : séparateur `;`. **La première ligne est toujours ignorée** (en-tête), même si elle n'en est pas un.
- Par ligne :
  - moins de 2 colonnes → ligne ignorée ;
  - code ou libellé vide (au sens PHP, `"0"` compte comme vide) → ligne ignorée ;
  - type : 3ᵉ colonne, espaces coupés ; absente → `general` ; présente mais vide → chaîne vide (comme le legacy, B-PLC-4) ; repris tel quel, sans validation ;
  - actif : 4ᵉ colonne ; absente → 1 ; présente → 1 si la valeur est non nulle (`intval`), 0 sinon.
- **Upsert par code** (correspondance exacte, sensible à la casse) : code existant → libellé, type et actif mis à jour ; sinon → création.
- Chaque ligne est écrite à part, **sans transaction**, comme le legacy.
- Compteur : nombre de lignes traitées (mises à jour comprises). Message « N comptes importés. ».
- Audit : une seule ligne `IMPORT` / `accounts` / 0 / « Imported N accounts from CSV ».
- Redirection vers la liste.

## Critères d'acceptation

Vérifiés sur la page moderne, avec le seed standard.

1. **Affichage** — La page s'ouvre, le titre contient « Plan Comptable », la liste contient `101000` et « Capital », le formulaire contient `name="code"`. *(équivalent de `testAccountsPageLoads`, `testAccountsPageShowsAccounts`, `testAccountsPageHasCreateForm`)*
2. **Ordre** — Les comptes sont triés par code.
3. **Total** — « Total: N comptes » correspond au nombre de comptes du seed.
4. **Recherche** — Chercher `capital` (ou `101`) : seuls les comptes dont le code ou le libellé correspondent sont listés, et le total est mis à jour.
5. **Filtre type** — Filtrer sur « Client » : seuls les comptes `customer` sont listés.
6. **Valeur « 0 »** — Chercher `0` : la recherche est ignorée (liste complète), comme le legacy.
7. **Pagination** — Avec plus de 50 comptes (créer des comptes de test puis les retirer), la première page affiche 50 lignes et des liens « Suivant » ; les liens conservent recherche et filtre ; `page=999` affiche la dernière page ; `page=abc` affiche la page 1.
8. **Réinitialiser** — Le lien vide la recherche et le filtre.
9. **Création** — Créer `TEST1` / « Compte test » : message « Compte créé. », ligne présente, audit `CREATE` présent.
10. **Normalisation** — Saisir `  t2  ` : enregistré en `t2` (pas de majuscules), libellé coupé.
11. **Validation** — Code vide, libellé vide, code existant (`101000`) : messages exacts, joints, rien écrit.
12. **Perte de saisie** — Après une erreur, le formulaire ne reprend pas la saisie (B-PLC-1).
13. **Modification** — « Modifier » ouvre `?edit=<id>` avec « Modifier le compte », formulaire pré-rempli, « Mettre à jour », « Annuler ». Après enregistrement : « Compte mis à jour. », audit `UPDATE` présent.
14. **Suppression autorisée** — Supprimer un compte sans ligne d'écriture : « Compte supprimé. », ligne disparue, audit `DELETE` présent.
15. **Suppression interdite** — Supprimer un compte utilisé dans `entry_lines` : « Impossible de supprimer : ce compte est utilisé dans des écritures. », rien supprimé, aucun audit.
16. **Import — nouveau compte** — Un CSV avec en-tête puis `999001;Compte import;customer;1` : message « 1 comptes importés. » (le message reprend le legacy, sans accord), compte créé avec type `customer`.
17. **Import — mise à jour** — Une ligne avec un code existant (`101000`) met à jour son libellé, sans créer de doublon.
18. **Import — lignes ignorées** — La première ligne est ignorée ; une ligne à une seule colonne et une ligne avec libellé vide ne comptent pas.
19. **Import — valeurs par défaut** — Sans 3ᵉ ni 4ᵉ colonne : type `general`, actif 1.
20. **Import — audit** — Une seule ligne `IMPORT` / `accounts` / 0 / « Imported N accounts from CSV ».
21. **Import — erreur d'upload** — Sans fichier : « Erreur lors de l'upload du fichier. », rien d'écrit.
22. **Accès** — Non connecté, la page redirige vers la connexion.

## Bugs legacy à consigner (non corrigés)

- **B-PLC-1** : après une erreur de validation, le formulaire ne reprend pas la saisie. Même mécanisme que B-USR-1.
- **B-PLC-2** : à la modification et à la suppression, l'existence de l'id n'est pas vérifiée. Avec un id inexistant, rien n'est modifié ou supprimé, mais l'audit est écrit et le succès s'affiche. Même cause que B-USR-2, B-USR-3, B-JRN-2.
- **B-PLC-3** : le type n'est pas validé côté serveur : une valeur hors liste peut être enregistrée. Effet : le compte n'apparaît dans aucun filtre (à consigner, pas de correction).

## Notes d'implémentation (non contractuelles)

- Les modèles de référence sont la page Journaux (formulaire, action à état, `key` selon le mode, bouton de suppression avec confirmation) et la page Utilisateurs (`getUser` en copie simple, contrôle de doublon en excluant l'id).
- Le legacy affiche « Supprimer » sans condition : la suppression interdite est donc montrée par le message, pas par l'absence du bouton. Ne pas « améliorer » cela.
- L'import reçoit un fichier : prévoir un champ `type="file"` dans un formulaire multipart, et lire le contenu côté serveur (action serveur acceptant un `FormData`).
- Lecture du CSV : décoder en UTF-8 (comme le legacy, sans traitement de BOM).
