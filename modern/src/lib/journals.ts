import { getDb } from "@/lib/db";

/** Ligne de la liste Journaux (cf. docs/issues/journaux/PRD.md). */
export type JournalListRow = {
  id: number;
  code: string;
  label: string;
  sequence_prefix: string;
  next_number: number;
  is_active: number;
  entry_count: number;
};

/** Tous les journaux, triés par code (comme le legacy). */
export function listJournals(): JournalListRow[] {
  return getDb()
    .prepare(
      `SELECT j.id,
              j.code,
              j.label,
              j.sequence_prefix,
              j.next_number,
              j.is_active,
              (SELECT COUNT(*) FROM entries e WHERE e.journal_id = j.id) AS entry_count
         FROM journals j
        ORDER BY j.code`,
    )
    .all() as JournalListRow[];
}
