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

/**
 * Un utilisateur par id (pour le mode édition), ou undefined.
 * Copie en objet simple : les lignes de node:sqlite n'ont pas de prototype
 * et ne peuvent pas être passées à un composant client.
 */
export function getUser(id: number): { id: number; username: string } | undefined {
  const row = getDb().prepare("SELECT id, username FROM users WHERE id = ?").get(id) as
    | { id: number; username: string }
    | undefined;
  return row ? { id: Number(row.id), username: String(row.username) } : undefined;
}

/**
 * Vrai si un AUTRE utilisateur porte déjà ce nom (sensible à la casse, comme le legacy).
 * `excludeId` = 0 à la création : aucun id ne vaut 0.
 */
export function usernameExists(username: string, excludeId = 0): boolean {
  return (
    getDb()
      .prepare("SELECT id FROM users WHERE username = ? AND id != ?")
      .get(username, excludeId) !== undefined
  );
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

/**
 * Met à jour le nom, et le mot de passe seulement s'il est fourni (`passwordHash` non null),
 * puis écrit l'audit `UPDATE`, dans une même transaction.
 *
 * Comme le legacy, l'existence de `id` n'est pas vérifiée (voir B-USR-2).
 */
export function updateUser(
  id: number,
  username: string,
  passwordHash: string | null,
  authorId: number,
): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    if (passwordHash === null) {
      db.prepare("UPDATE users SET username = ? WHERE id = ?").run(username, id);
    } else {
      db.prepare("UPDATE users SET username = ?, password_hash = ? WHERE id = ?").run(
        username,
        passwordHash,
        id,
      );
    }
    writeAudit(db, authorId, "UPDATE", "users", id, `User ${username} updated`);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Nombre d'écritures créées par un utilisateur. */
export function countEntriesBy(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM entries WHERE created_by = ?")
    .get(userId) as { n: number };
  return Number(row.n);
}

/**
 * Supprime l'utilisateur et écrit l'audit `DELETE`, dans une même transaction.
 * Comme le legacy, l'existence de `id` n'est pas vérifiée (voir B-USR-3).
 */
export function deleteUser(id: number, authorId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    writeAudit(db, authorId, "DELETE", "users", id, "User deleted");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
