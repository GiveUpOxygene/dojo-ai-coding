import { getDb } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { phpEmpty, phpTrim, phpTruthy } from "@/lib/legacy";

/** Ligne du plan comptable (cf. docs/issues/plan-comptable/PRD.md). */
export type AccountRow = {
  id: number;
  code: string;
  label: string;
  type: string;
  is_active: number;
};

export const PER_PAGE = 50;

export type AccountFilters = { search: string; type: string };

export type AccountPage = {
  rows: AccountRow[];
  total: number;
  page: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

/**
 * Comptes filtrés et paginés, comme le legacy :
 * - recherche sur code ou libellé (LIKE, les caractères % et _ restent des jokers) ;
 * - `if ($search)` / `if ($type_filter)` : la valeur "0" est ignorée ;
 * - `paginate()` : page < 1 ou non numérique → 1, page > total → dernière page.
 */
export function listAccounts(filters: AccountFilters, requestedPage: number): AccountPage {
  const db = getDb();
  const where: string[] = ["1=1"];
  const params: (string | number)[] = [];

  if (phpTruthy(filters.search)) {
    where.push("(code LIKE ? OR label LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  if (phpTruthy(filters.type)) {
    where.push("type = ?");
    params.push(filters.type);
  }
  const whereSql = where.join(" AND ");

  const countRow = db
    .prepare(`SELECT COUNT(*) AS n FROM accounts WHERE ${whereSql}`)
    .get(...params) as { n: number };
  const total = Number(countRow.n);

  // paginate() du legacy
  const totalPages = Math.ceil(total / PER_PAGE);
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const offset = (page - 1) * PER_PAGE;

  const rows = db
    .prepare(
      `SELECT id, code, label, type, is_active FROM accounts
        WHERE ${whereSql}
        ORDER BY code
        LIMIT ? OFFSET ?`,
    )
    .all(...params, PER_PAGE, offset) as AccountRow[];

  return {
    rows: rows.map((r) => ({
      id: Number(r.id),
      code: String(r.code),
      label: String(r.label),
      type: String(r.type),
      is_active: Number(r.is_active),
    })),
    total,
    page,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}

/** Vrai si un AUTRE compte porte déjà ce code (`excludeId` = 0 à la création). */
export function accountCodeExists(code: string, excludeId = 0): boolean {
  return (
    getDb().prepare("SELECT id FROM accounts WHERE code = ? AND id != ?").get(code, excludeId) !==
    undefined
  );
}

export type AccountInput = {
  code: string;
  label: string;
  type: string;
  is_active: number;
};

/** Crée le compte et écrit l'audit `CREATE`, dans une même transaction. */
export function insertAccount(input: AccountInput, authorId: number): number {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare("INSERT INTO accounts (code, label, type, is_active) VALUES (?, ?, ?, ?)")
      .run(input.code, input.label, input.type, input.is_active);
    const id = Number(result.lastInsertRowid);
    writeAudit(db, authorId, "CREATE", "accounts", id, `Account ${input.code} created`);
    db.exec("COMMIT");
    return id;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Compte à modifier (copie simple, sans prototype nul). Undefined si l'id n'existe pas. */
export function getAccount(id: number): (AccountInput & { id: number }) | undefined {
  const row = getDb()
    .prepare("SELECT id, code, label, type, is_active FROM accounts WHERE id = ?")
    .get(id) as
    | { id: number; code: string; label: string; type: string; is_active: number }
    | undefined;
  if (!row) return undefined;
  return {
    id: Number(row.id),
    code: String(row.code),
    label: String(row.label),
    type: String(row.type),
    is_active: Number(row.is_active),
  };
}

/**
 * Met à jour le compte et écrit l'audit `UPDATE`, dans une même transaction.
 * B-PLC-2 : l'existence de l'id n'est pas vérifiée. Un id inconnu ne modifie rien,
 * mais l'audit est écrit comme pour un vrai compte.
 */
export function updateAccount(id: number, input: AccountInput, authorId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare("UPDATE accounts SET code = ?, label = ?, type = ?, is_active = ? WHERE id = ?").run(
      input.code,
      input.label,
      input.type,
      input.is_active,
      id,
    );
    writeAudit(db, authorId, "UPDATE", "accounts", id, `Account ${input.code} updated`);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Nombre de lignes d'écriture utilisant le compte (contrôle de suppression). */
export function countEntryLinesForAccount(accountId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM entry_lines WHERE account_id = ?")
    .get(accountId) as { n: number };
  return Number(row.n);
}

/**
 * Supprime le compte et écrit l'audit `DELETE`, dans une même transaction.
 * B-PLC-2 : l'existence de l'id n'est pas vérifiée (un id inconnu écrit quand même l'audit).
 */
export function deleteAccount(id: number, authorId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM accounts WHERE id = ?").run(id);
    writeAudit(db, authorId, "DELETE", "accounts", id, "Account deleted");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Ligne valide d'un import CSV (après contrôle des colonnes et des valeurs vides). */
export type ImportedAccount = { code: string; label: string; type: string; is_active: number };

/**
 * Lit les lignes d'un CSV `code;libelle;type;actif` comme le legacy :
 * - la première ligne est toujours ignorée (en-tête) ;
 * - moins de 2 colonnes, ou code / libellé vide au sens PHP → ligne ignorée ;
 * - type : 3ᵉ colonne reprise telle quelle (vide compris) ; absente → `general` ;
 * - actif : 4ᵉ colonne ; absente → 1 ; sinon 1 si intval() non nul, 0 sinon.
 */
export function parseAccountRows(rows: string[][]): ImportedAccount[] {
  const accounts: ImportedAccount[] = [];
  for (const row of rows.slice(1)) {
    if (row.length < 2) continue;
    const code = phpTrim(row[0]);
    const label = phpTrim(row[1]);
    if (phpEmpty(code) || phpEmpty(label)) continue;
    const type = row.length > 2 ? phpTrim(row[2]) : "general";
    const isActive = row.length > 3 ? ((Number.parseInt(row[3], 10) || 0) !== 0 ? 1 : 0) : 1;
    accounts.push({ code, label, type, is_active: isActive });
  }
  return accounts;
}

/**
 * Crée ou met à jour (par code exact, sensible à la casse) chaque compte, sans transaction
 * (comme le legacy), puis écrit une seule ligne d'audit `IMPORT`. Renvoie le compteur.
 */
export function importAccounts(accounts: ImportedAccount[], authorId: number): number {
  const db = getDb();
  const findByCode = db.prepare("SELECT id FROM accounts WHERE code = ?");
  const update = db.prepare("UPDATE accounts SET label = ?, type = ?, is_active = ? WHERE code = ?");
  const insert = db.prepare("INSERT INTO accounts (code, label, type, is_active) VALUES (?, ?, ?, ?)");

  for (const a of accounts) {
    if (findByCode.get(a.code) !== undefined) {
      update.run(a.label, a.type, a.is_active, a.code);
    } else {
      insert.run(a.code, a.label, a.type, a.is_active);
    }
  }
  writeAudit(db, authorId, "IMPORT", "accounts", 0, `Imported ${accounts.length} accounts from CSV`);
  return accounts.length;
}
