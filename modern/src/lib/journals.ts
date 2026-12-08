import { getDb } from "@/lib/db";
import { writeAudit } from "@/lib/audit";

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

/** Vrai si un AUTRE journal porte déjà ce code (`excludeId` = 0 à la création). */
export function journalCodeExists(code: string, excludeId = 0): boolean {
  return (
    getDb().prepare("SELECT id FROM journals WHERE code = ? AND id != ?").get(code, excludeId) !==
    undefined
  );
}

export type JournalInput = {
  code: string;
  label: string;
  sequence_prefix: string;
  next_number: number;
  is_active: number;
};

/** Crée le journal et écrit l'audit `CREATE`, dans une même transaction. */
export function insertJournal(input: JournalInput, authorId: number): number {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare(
        "INSERT INTO journals (code, label, sequence_prefix, next_number, is_active) VALUES (?, ?, ?, ?, ?)",
      )
      .run(input.code, input.label, input.sequence_prefix, input.next_number, input.is_active);
    const id = Number(result.lastInsertRowid);
    writeAudit(db, authorId, "CREATE", "journals", id, `Journal ${input.code} created`);
    db.exec("COMMIT");
    return id;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
