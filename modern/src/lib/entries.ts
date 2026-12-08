import { getDb } from "@/lib/db";
import { phpTruthy } from "@/lib/legacy";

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
