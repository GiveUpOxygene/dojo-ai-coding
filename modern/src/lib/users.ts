import { getDb } from "@/lib/db";
import { writeAudit } from "@/lib/audit";

/** Ligne de la liste Utilisateurs (cf. docs/issues/utilisateurs/PRD.md). */
export type UserListRow = {
  id: number;
  username: string;
  created_at: string;
  last_login: string | null;
  entry_count: number;
};

/** Tous les utilisateurs, triés par nom (comme le legacy). */
export function listUsers(): UserListRow[] {
  return getDb()
    .prepare(
      `SELECT u.id,
              u.username,
              u.created_at,
              (SELECT MAX(al.created_at) FROM audit_log al
                 WHERE al.user_id = u.id AND al.action = 'LOGIN') AS last_login,
              (SELECT COUNT(*) FROM entries e WHERE e.created_by = u.id) AS entry_count
         FROM users u
        ORDER BY u.username`,
    )
    .all() as UserListRow[];
}

/** Vrai si un utilisateur porte déjà ce nom (sensible à la casse, comme le legacy). */
export function usernameExists(username: string): boolean {
  return getDb().prepare("SELECT id FROM users WHERE username = ?").get(username) !== undefined;
}

/**
 * Crée l'utilisateur et écrit l'audit `CREATE`, dans une même transaction.
 * Le hash est calculé par l'appelant (même schéma que la connexion).
 */
export function insertUser(username: string, passwordHash: string, authorId: number): number {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare("INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, datetime('now'))")
      .run(username, passwordHash);
    const id = Number(result.lastInsertRowid);
    writeAudit(db, authorId, "CREATE", "users", id, `User ${username} created`);
    db.exec("COMMIT");
    return id;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
