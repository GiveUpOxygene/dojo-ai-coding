# Procédure de parité des états (ticket 04)

Vérifie que journal, grand livre et balance donnent les résultats attendus sur le seed
et dans les deux cas reproduits (B-ETA-1, B-ETA-2). À exécuter sur une base modern
(`modern/data/compta.db`) avec un serveur lancé (`npm run start -- -p 3000`), session admin.

## Prérequis

- Node 24 (`node:sqlite`). Helper SQL : un script qui ouvre `modern/data/compta.db` et exécute une requête (lecture ou écriture).
- Session : cookie `session` d'un utilisateur connecté (admin).

## Étape 0 — Référence (seed)

SQL (attendu : 8 écritures posted, 23 945 en débit et en crédit) :

    SELECT COUNT(*) AS n, ROUND(SUM(total_debit),2) AS d, ROUND(SUM(total_credit),2) AS c
      FROM entries WHERE status = 'posted';

Les trois états doivent afficher 23 945,00 EUR en débit et en crédit, et la balance « Balance équilibrée ».

## Étape 1 — Pièce orpheline (B-ETA-1)

Insérer un en-tête posted sans lignes, de 1 000 000 (cas d'une pièce rejetée par le trigger de montant) :

    INSERT INTO entries (journal_id, entry_date, piece_number, label, status, total_debit, total_credit, created_by, created_at)
    VALUES (1, '2026-03-01', 'ORPH-TEST', 'Orpheline test', 'posted', 1000000, 1000000, 1, datetime('now'));

Attendu :
- journal : « Nb Pièces » = 9, « Total Débit » = 1 023 945,00 EUR, la pièce ORPH-TEST apparaît sans ligne ;
- grand livre : totaux inchangés (23 945,00 EUR), la pièce n'apparaît pas ;
- balance : totaux inchangés (23 945,00 EUR), « Balance équilibrée ».

## Étape 2 — Compte aux seuls montants négatifs (B-ETA-2)

Compte libre (sans ligne) : `SELECT code FROM accounts WHERE id NOT IN (SELECT account_id FROM entry_lines) ORDER BY code LIMIT 1` (dans le test : `120000`, id 3).

Insérer une pièce posted équilibrée en négatif :

    INSERT INTO entries (id, journal_id, entry_date, piece_number, label, status, total_debit, total_credit, created_by, created_at)
    VALUES (900001, 1, '2026-04-01', 'NEG-TEST', 'Negatif test', 'posted', -50, -50, 1, datetime('now'));
    INSERT INTO entry_lines (entry_id, line_no, account_id, label, debit, credit) VALUES (900001, 1, 3, 'neg', -50, 0);
    INSERT INTO entry_lines (entry_id, line_no, account_id, label, debit, credit) VALUES (900001, 2, 5, 'neg', 0, -50);

Attendu :
- balance : le compte `120000` n'apparaît pas ; « Attention : écart de 50,00 EUR » (effet de B-ETA-2 : les mouvements masqués ne compensent plus) ;
- grand livre : le compte `120000` apparaît avec sa ligne négative (solde −50,00 EUR) ;
- journal : la pièce NEG-TEST apparaît avec ses totaux négatifs.

## Étape 3 — Concordance des totaux

Les lignes des pièces de test sont les seules différences avec l'étape 0 : l'orpheline n'a pas de ligne, la pièce NEG-TEST ajoute −50 en débit et −50 en crédit. Attendu par SQL : 23 895 en débit et en crédit (23 945 − 50).

    SELECT ROUND(SUM(debit),2) AS d, ROUND(SUM(credit),2) AS c FROM entry_lines;

## Étape 4 — Nettoyage

Les écritures posted sont protégées par le trigger `trg_protect_posted_entries` : passer en `draft` avant suppression. Supprimer les lignes puis les en-têtes de test, puis vérifier le retour à l'état initial :

    UPDATE entries SET status = 'draft' WHERE piece_number IN ('ORPH-TEST', 'NEG-TEST');
    DELETE FROM entry_lines WHERE entry_id IN (SELECT id FROM entries WHERE piece_number = 'NEG-TEST');
    DELETE FROM entries WHERE piece_number IN ('ORPH-TEST', 'NEG-TEST');

Attendu : 8 écritures, 19 lignes, audit inchangé (les insertions directes n'écrivent pas d'audit).
