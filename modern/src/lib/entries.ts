import { getDb } from "@/lib/db";
import { phpTruthy } from "@/lib/legacy";
import { writeAudit } from "@/lib/audit";

/** Ligne de la liste des écritures (cf. docs/issues/ecritures/PRD.md). */
export type EntryListRow = {
  id: number;
  entry_date: string;
  piece_number: string;
  label: string;
  total_debit: number;
  total_credit: number;
  journal_code: string;
  created_by_name: string;
};

export const ENTRIES_PER_PAGE = 30;

export type EntryFilters = { journalId: string; search: string };

export type EntryPage = {
  rows: EntryListRow[];
  total: number;
  page: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

/** Journaux proposés par le filtre : actifs seulement (`get_journals()` du legacy). */
export function listActiveJournals(): { id: number; code: string; label: string }[] {
  const rows = getDb()
    .prepare("SELECT id, code, label FROM journals WHERE is_active = 1 ORDER BY code")
    .all() as { id: number; code: string; label: string }[];
  return rows.map((r) => ({ id: Number(r.id), code: String(r.code), label: String(r.label) }));
}

/**
 * Écritures filtrées et paginées, comme `list.php` du legacy :
 * - tri par date décroissante puis id décroissant ;
 * - `if ($journal_id)` / `if ($search)` : la valeur "0" est ignorée ;
 * - filtre journal : `intval()` (valeur non numérique → 0, donc aucune pièce) ;
 * - recherche sur libellé ou numéro de pièce (LIKE) ;
 * - `paginate()` : page < 1 ou non numérique → 1, au-delà → dernière page.
 */
export function listEntries(filters: EntryFilters, requestedPage: number): EntryPage {
  const db = getDb();
  const where: string[] = ["1=1"];
  const params: (string | number)[] = [];

  if (phpTruthy(filters.journalId)) {
    where.push("e.journal_id = ?");
    params.push(Number.parseInt(filters.journalId, 10) || 0);
  }
  if (phpTruthy(filters.search)) {
    where.push("(e.label LIKE ? OR e.piece_number LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  const whereSql = where.join(" AND ");

  const countRow = db
    .prepare(`SELECT COUNT(*) AS n FROM entries e WHERE ${whereSql}`)
    .get(...params) as { n: number };
  const total = Number(countRow.n);

  const totalPages = Math.ceil(total / ENTRIES_PER_PAGE);
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const offset = (page - 1) * ENTRIES_PER_PAGE;

  const rows = db
    .prepare(
      `SELECT e.id, e.entry_date, e.piece_number, e.label, e.total_debit, e.total_credit,
              j.code AS journal_code, u.username AS created_by_name
         FROM entries e
         LEFT JOIN journals j ON e.journal_id = j.id
         LEFT JOIN users u ON e.created_by = u.id
        WHERE ${whereSql}
        ORDER BY e.entry_date DESC, e.id DESC
        LIMIT ? OFFSET ?`,
    )
    .all(...params, ENTRIES_PER_PAGE, offset) as Record<string, unknown>[];

  return {
    rows: rows.map((r) => ({
      id: Number(r.id),
      entry_date: String(r.entry_date),
      piece_number: r.piece_number === null ? "" : String(r.piece_number),
      label: String(r.label),
      total_debit: Number(r.total_debit),
      total_credit: Number(r.total_credit),
      journal_code: r.journal_code === null ? "" : String(r.journal_code),
      created_by_name: r.created_by_name === null ? "" : String(r.created_by_name),
    })),
    total,
    page,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}

/** En-tête d'une pièce, pour la consultation (cf. `edit.php?id=` du legacy). */
export type EntryHeader = {
  id: number;
  entry_date: string | null;
  piece_number: string;
  label: string;
  journal_code: string;
  total_debit: number;
  total_credit: number;
};

/** Ligne d'une pièce, avec le compte (LEFT JOIN : code et libellé peuvent être absents). */
export type EntryLine = {
  line_no: number;
  account_code: string;
  account_label: string;
  label: string;
  debit: number;
  credit: number;
};

/** Pièce complète, ou undefined si l'id n'existe pas. */
export function getEntry(id: number): { header: EntryHeader; lines: EntryLine[] } | undefined {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT e.id, e.entry_date, e.piece_number, e.label, e.total_debit, e.total_credit,
              j.code AS journal_code
         FROM entries e
         LEFT JOIN journals j ON e.journal_id = j.id
        WHERE e.id = ?`,
    )
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return undefined;

  const lines = db
    .prepare(
      `SELECT el.line_no, el.label, el.debit, el.credit, a.code AS account_code, a.label AS account_label
         FROM entry_lines el
         LEFT JOIN accounts a ON el.account_id = a.id
        WHERE el.entry_id = ?
        ORDER BY el.line_no`,
    )
    .all(id) as Record<string, unknown>[];

  const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  return {
    header: {
      id: Number(row.id),
      entry_date: row.entry_date === null ? null : String(row.entry_date),
      piece_number: str(row.piece_number),
      label: str(row.label),
      journal_code: str(row.journal_code),
      total_debit: Number(row.total_debit),
      total_credit: Number(row.total_credit),
    },
    lines: lines.map((l) => ({
      line_no: Number(l.line_no),
      account_code: str(l.account_code),
      account_label: str(l.account_label),
      label: str(l.label),
      debit: Number(l.debit),
      credit: Number(l.credit),
    })),
  };
}

/** Comptes proposés à la saisie : actifs seulement (`get_accounts()` du legacy). */
export function listActiveAccounts(): { id: number; code: string; label: string }[] {
  const rows = getDb()
    .prepare("SELECT id, code, label FROM accounts WHERE is_active = 1 ORDER BY code")
    .all() as { id: number; code: string; label: string }[];
  return rows.map((r) => ({ id: Number(r.id), code: String(r.code), label: String(r.label) }));
}

/** Ligne retenue pour l'enregistrement (lignes sans compte déjà écartées). */
export type NewEntryLine = {
  lineNo: number;
  accountId: number;
  label: string;
  debit: number;
  credit: number;
};

export type NewEntryInput = {
  journalId: number;
  /** Date au format YYYY-MM-DD, ou la chaîne 'NULL' (B-ECR-5). */
  entryDate: string;
  label: string;
  lines: NewEntryLine[];
  totalDebit: number;
  totalCredit: number;
};

/**
 * Erreur SQL d'un INSERT de pièce, avec la requête en cause (équivalent du `die()` de `db_query()`
 * du legacy : « SQL Error: … » suivi de « Query: … »).
 */
export class EntrySqlError extends Error {
  constructor(
    message: string,
    public readonly query: string,
  ) {
    super(message);
    this.name = "EntrySqlError";
  }
}

/**
 * Enregistre une pièce comme le legacy, sans transaction (B-ECR-2) :
 * 1. numéro : prefixe + année du jour du serveur + next_number sur 6 chiffres, puis
 *    `next_number` incrémenté (sans vérifier le journal, B-ECR-3) ;
 * 2. en-tête `posted` ; 3. une ligne par INSERT ; 4. audit `CREATE`.
 * Une erreur (ex. trigger de montant) interrompt la suite : l'en-tête reste en base.
 */
export function createEntry(input: NewEntryInput, authorId: number): { id: number; pieceNumber: string } {
  const db = getDb();

  // Journal absent : prefixe vide et next_number à 0, comme les null du legacy.
  const journal = db
    .prepare("SELECT sequence_prefix, next_number FROM journals WHERE id = ?")
    .get(input.journalId) as { sequence_prefix: string; next_number: number } | undefined;
  const prefix = journal ? String(journal.sequence_prefix) : "";
  const nextNumber = journal ? Number(journal.next_number) : 0;
  const year = new Date().getFullYear();
  const pieceNumber = `${prefix}${year}-${String(nextNumber).padStart(6, "0")}`;

  db.prepare("UPDATE journals SET next_number = next_number + 1 WHERE id = ?").run(input.journalId);

  const header = db
    .prepare(
      `INSERT INTO entries (journal_id, entry_date, piece_number, label, status, total_debit, total_credit,
                            created_by, created_at, posted_at)
       VALUES (?, ?, ?, ?, 'posted', ?, ?, ?, datetime('now'), datetime('now'))`,
    )
    .run(input.journalId, input.entryDate, pieceNumber, input.label, input.totalDebit, input.totalCredit, authorId);
  const id = Number(header.lastInsertRowid);

  const insertLine = db.prepare(
    "INSERT INTO entry_lines (entry_id, line_no, account_id, label, debit, credit) VALUES (?, ?, ?, ?, ?, ?)",
  );
  for (const l of input.lines) {
    try {
      insertLine.run(id, l.lineNo, l.accountId, l.label, l.debit, l.credit);
    } catch (err) {
      // Requête reconstruite avec les valeurs, comme la chaîne SQL du legacy.
      const query = `INSERT INTO entry_lines (entry_id, line_no, account_id, label, debit, credit) VALUES (${id}, ${l.lineNo}, ${l.accountId}, '${l.label}', ${l.debit}, ${l.credit})`;
      throw new EntrySqlError((err as Error).message, query);
    }
  }

  writeAudit(db, authorId, "CREATE", "entries", id, `Entry created: ${pieceNumber}`);
  return { id, pieceNumber };
}
