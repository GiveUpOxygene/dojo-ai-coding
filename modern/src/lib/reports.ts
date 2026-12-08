import { getDb } from "@/lib/db";
import { phpTruthy } from "@/lib/legacy";

/** Ligne d'une pièce dans l'état du journal (code de compte seulement, comme le legacy). */
export type JournalReportLine = {
  account_code: string;
  label: string;
  debit: number;
  credit: number;
};

/** Pièce de l'état du journal. Totaux = totaux d'en-tête (voir B-ETA-1). */
export type JournalReportPiece = {
  id: number;
  entry_date: string | null;
  piece_number: string;
  label: string;
  total_debit: number;
  total_credit: number;
  lines: JournalReportLine[];
};

/** Groupe de pièces d'un même journal. */
export type JournalReportGroup = {
  journal_code: string;
  journal_label: string;
  pieces: JournalReportPiece[];
};

export type JournalReport = {
  groups: JournalReportGroup[];
  pieceCount: number;
  grandDebit: number;
  grandCredit: number;
};

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/**
 * État du journal (cf. docs/issues/etats/PRD.md, « Journal ») :
 * - pièces `posted`, filtre journal (`if ($journal_id)` : "0" ignoré, `intval()` sinon) ;
 * - tri par code de journal, date d'écriture, id ;
 * - totaux d'en-tête (`entries.total_debit/credit`), y compris pour une pièce orpheline (B-ETA-1).
 */
export function getJournalReport(journalId: string): JournalReport {
  const db = getDb();
  const where: string[] = ["e.status = 'posted'"];
  const params: number[] = [];
  if (phpTruthy(journalId)) {
    where.push("e.journal_id = ?");
    params.push(Number.parseInt(journalId, 10) || 0);
  }

  const entries = db
    .prepare(
      `SELECT e.id, e.entry_date, e.piece_number, e.label, e.total_debit, e.total_credit,
              j.code AS journal_code, j.label AS journal_label
         FROM entries e
         LEFT JOIN journals j ON e.journal_id = j.id
        WHERE ${where.join(" AND ")}
        ORDER BY j.code, e.entry_date, e.id`,
    )
    .all(...params) as Record<string, unknown>[];

  const lineStmt = db.prepare(
    `SELECT el.label, el.debit, el.credit, a.code AS account_code
       FROM entry_lines el
       LEFT JOIN accounts a ON el.account_id = a.id
      WHERE el.entry_id = ?
      ORDER BY el.line_no`,
  );

  const groups: JournalReportGroup[] = [];
  let grandDebit = 0;
  let grandCredit = 0;

  for (const e of entries) {
    const journalCode = str(e.journal_code);
    let group = groups[groups.length - 1];
    if (!group || group.journal_code !== journalCode) {
      group = { journal_code: journalCode, journal_label: str(e.journal_label), pieces: [] };
      groups.push(group);
    }

    const lines = (lineStmt.all(Number(e.id)) as Record<string, unknown>[]).map((l) => ({
      account_code: str(l.account_code),
      label: str(l.label),
      debit: Number(l.debit),
      credit: Number(l.credit),
    }));

    const piece: JournalReportPiece = {
      id: Number(e.id),
      entry_date: e.entry_date === null ? null : String(e.entry_date),
      piece_number: str(e.piece_number),
      label: str(e.label),
      total_debit: Number(e.total_debit),
      total_credit: Number(e.total_credit),
      lines,
    };
    group.pieces.push(piece);
    grandDebit += piece.total_debit;
    grandCredit += piece.total_credit;
  }

  return {
    groups,
    pieceCount: entries.length,
    grandDebit,
    grandCredit,
  };
}

/** Ligne du grand livre, avec son solde courant (cumul débit − crédit du compte). */
export type LedgerLine = {
  entry_date: string | null;
  journal_code: string;
  piece_number: string;
  label: string;
  debit: number;
  credit: number;
  running_balance: number;
};

/** Compte du grand livre : lignes triées et totaux du compte. */
export type LedgerAccount = {
  code: string;
  label: string;
  lines: LedgerLine[];
  total_debit: number;
  total_credit: number;
};

export type LedgerReport = {
  accounts: LedgerAccount[];
  grandDebit: number;
  grandCredit: number;
};

export type LedgerFilters = { accountFrom: string; accountTo: string; journalId: string };

/**
 * Grand livre (cf. docs/issues/etats/PRD.md, « Grand livre ») :
 * - lignes de pièces `posted` ; plage de comptes en comparaison de chaînes (`>=` / `<=`) ;
 *   une valeur vide est ignorée (`if ($account_from)`) ;
 * - filtre journal (`"0"` ignoré, `intval()` sinon) ;
 * - tri par code de compte, date, id d'écriture, numéro de ligne ;
 * - solde courant = cumul débit − crédit depuis la première ligne du compte.
 */
export function getLedgerReport(filters: LedgerFilters): LedgerReport {
  const db = getDb();
  const where: string[] = ["e.status = 'posted'"];
  const params: (string | number)[] = [];
  if (phpTruthy(filters.accountFrom)) {
    where.push("a.code >= ?");
    params.push(filters.accountFrom);
  }
  if (phpTruthy(filters.accountTo)) {
    where.push("a.code <= ?");
    params.push(filters.accountTo);
  }
  if (phpTruthy(filters.journalId)) {
    where.push("e.journal_id = ?");
    params.push(Number.parseInt(filters.journalId, 10) || 0);
  }

  const rows = db
    .prepare(
      `SELECT a.code AS account_code, a.label AS account_label,
              e.entry_date, e.piece_number, j.code AS journal_code,
              el.label AS line_label, el.debit, el.credit
         FROM entry_lines el
         INNER JOIN entries e ON el.entry_id = e.id
         INNER JOIN accounts a ON el.account_id = a.id
         LEFT JOIN journals j ON e.journal_id = j.id
        WHERE ${where.join(" AND ")}
        ORDER BY a.code, e.entry_date, e.id, el.line_no`,
    )
    .all(...params) as Record<string, unknown>[];

  const accounts: LedgerAccount[] = [];
  let grandDebit = 0;
  let grandCredit = 0;

  for (const r of rows) {
    const code = str(r.account_code);
    let account = accounts[accounts.length - 1];
    if (!account || account.code !== code) {
      account = { code, label: str(r.account_label), lines: [], total_debit: 0, total_credit: 0 };
      accounts.push(account);
    }
    const debit = Number(r.debit);
    const credit = Number(r.credit);
    const previous = account.lines.length > 0 ? account.lines[account.lines.length - 1].running_balance : 0;
    account.lines.push({
      entry_date: r.entry_date === null ? null : String(r.entry_date),
      journal_code: str(r.journal_code),
      piece_number: str(r.piece_number),
      label: str(r.line_label),
      debit,
      credit,
      running_balance: previous + (debit - credit),
    });
    account.total_debit += debit;
    account.total_credit += credit;
  }

  for (const a of accounts) {
    grandDebit += a.total_debit;
    grandCredit += a.total_credit;
  }

  return { accounts, grandDebit, grandCredit };
}

/** Ligne de la balance générale. */
export type TrialBalanceRow = {
  code: string;
  label: string;
  total_debit: number;
  total_credit: number;
  solde_debit: number;
  solde_credit: number;
};

export type TrialBalance = {
  rows: TrialBalanceRow[];
  grandDebit: number;
  grandCredit: number;
  grandSoldeDebit: number;
  grandSoldeCredit: number;
};

/**
 * Balance générale (cf. docs/issues/etats/PRD.md, « Balance ») : pas de filtre.
 * - requête du legacy à l'identique : le filtre `posted` est dans la clause ON du LEFT JOIN
 *   sur `entries`, donc les lignes de la table `entry_lines` restent comptées ;
 * - `HAVING SUM(débit) > 0 OR SUM(crédit) > 0` : les comptes aux seuls montants négatifs
 *   sont masqués (B-ETA-2) ;
 * - solde = débit − crédit ; soldes débiteur (> 0) et créditeur (valeur absolue, < 0).
 */
export function getTrialBalance(): TrialBalance {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.code, a.label, SUM(el.debit) AS total_debit, SUM(el.credit) AS total_credit
         FROM accounts a
         LEFT JOIN entry_lines el ON el.account_id = a.id
         LEFT JOIN entries e ON el.entry_id = e.id AND e.status = 'posted'
        GROUP BY a.id, a.code, a.label
       HAVING total_debit > 0 OR total_credit > 0
        ORDER BY a.code`,
    )
    .all() as Record<string, unknown>[];

  const result: TrialBalanceRow[] = rows.map((r) => {
    const totalDebit = Number(r.total_debit);
    const totalCredit = Number(r.total_credit);
    const solde = totalDebit - totalCredit;
    return {
      code: String(r.code),
      label: String(r.label),
      total_debit: totalDebit,
      total_credit: totalCredit,
      solde_debit: solde > 0 ? solde : 0,
      solde_credit: solde < 0 ? Math.abs(solde) : 0,
    };
  });

  let grandDebit = 0;
  let grandCredit = 0;
  let grandSoldeDebit = 0;
  let grandSoldeCredit = 0;
  for (const r of result) {
    grandDebit += r.total_debit;
    grandCredit += r.total_credit;
    grandSoldeDebit += r.solde_debit;
    grandSoldeCredit += r.solde_credit;
  }

  return { rows: result, grandDebit, grandCredit, grandSoldeDebit, grandSoldeCredit };
}
