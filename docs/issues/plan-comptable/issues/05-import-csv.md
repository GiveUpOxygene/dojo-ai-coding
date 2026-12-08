# 05 — Importer des comptes depuis un CSV

**PRD** : [../PRD.md](../PRD.md)
**Dépend de** : [01](01-liste.md)
**Référence legacy** : `legacy/www/modules/setup/accounts.php` (action `import`), pas de test legacy : les critères viennent du code.

## Objectif

Ajouter le formulaire d'import CSV en bas de page, avec la lecture, l'upsert par code, le message de compteur et l'audit `IMPORT`.

## À faire

- Formulaire multipart en bas de page : champ fichier `.csv`, bouton « Importer », aide « (Format: code;libelle;type;actif) ».
- Pas de fichier ou erreur d'upload : « Erreur lors de l'upload du fichier. », rien d'écrit.
- Lecture UTF-8, séparateur `;`, **première ligne ignorée** (toujours).
- Par ligne : moins de 2 colonnes → ignorée ; code ou libellé vide au sens PHP → ignorée ; type absent → `general` ; type présent mais vide → chaîne vide (comme le legacy, B-PLC-4) ; actif absent → 1, sinon 1 si valeur non nulle, 0 sinon.
- Upsert par code (correspondance exacte, sensible à la casse) : mise à jour du libellé, du type et de l'actif, ou création.
- Chaque ligne écrite à part, **sans transaction** (comme le legacy).
- Compteur = lignes traitées, mises à jour comprises. Message « N comptes importés. ».
- Audit : une seule ligne `IMPORT` / `accounts` / 0 / « Imported N accounts from CSV ».
- Redirection vers la liste.

## Critères d'acceptation

- [ ] Sans fichier : « Erreur lors de l'upload du fichier. », rien d'écrit.
- [ ] Un CSV `code;libelle;type;actif` avec un compte nouveau (`999001;Compte import;customer;1`) : « 1 comptes importés. », compte créé avec type `customer`.
- [ ] Une ligne avec un code existant (`101000`) met à jour son libellé, sans doublon.
- [ ] La première ligne est ignorée ; une ligne à une colonne et une ligne au libellé vide ne sont pas comptées.
- [ ] Sans 3ᵉ ni 4ᵉ colonne : type `general`, actif 1.
- [ ] Une seule ligne d'audit `IMPORT` avec le bon compteur.
