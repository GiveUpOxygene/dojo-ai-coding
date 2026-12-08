import { getDb } from "@/lib/db";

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
