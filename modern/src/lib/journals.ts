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

/**
 * Un journal complet par id (pour le mode édition), ou undefined.
 * Copie en objet simple : les lignes node:sqlite ne peuvent pas aller dans un composant client.
 */
export function getJournal(id: number): JournalInput & { id: number } | undefined {
  const row = getDb()
    .prepare(
      "SELECT id, code, label, sequence_prefix, next_number, is_active FROM journals WHERE id = ?",
    )
    .get(id) as
    | { id: number; code: string; label: string; sequence_prefix: string; next_number: number; is_active: number }
    | undefined;
  if (!row) return undefined;
  return {
    id: Number(row.id),
    code: String(row.code),
    label: String(row.label),
    sequence_prefix: String(row.sequence_prefix),
    next_number: Number(row.next_number),
    is_active: Number(row.is_active),
  };
}

/**
 * Met à jour tous les champs et écrit l'audit `UPDATE`, dans une même transaction.
 * Comme le legacy, l'existence de `id` n'est pas vérifiée (voir B-JRN-2).
 */
export function updateJournal(id: number, input: JournalInput, authorId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare(
      "UPDATE journals SET code = ?, label = ?, sequence_prefix = ?, next_number = ?, is_active = ? WHERE id = ?",
    ).run(input.code, input.label, input.sequence_prefix, input.next_number, input.is_active, id);
    writeAudit(db, authorId, "UPDATE", "journals", id, `Journal ${input.code} updated`);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Nombre d'écritures d'un journal. */
export function countEntriesInJournal(journalId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM entries WHERE journal_id = ?")
    .get(journalId) as { n: number };
  return Number(row.n);
}

/**
 * Supprime le journal et écrit l'audit `DELETE`, dans une même transaction.
 * Comme le legacy, l'existence de `id` n'est pas vérifiée (voir B-JRN-2).
 */
export function deleteJournal(id: number, authorId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM journals WHERE id = ?").run(id);
    writeAudit(db, authorId, "DELETE", "journals", id, "Journal deleted");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
