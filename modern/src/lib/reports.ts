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
