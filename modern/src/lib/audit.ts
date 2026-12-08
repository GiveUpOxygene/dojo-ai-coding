import type { DatabaseSync } from "node:sqlite";

/**
 * Journal d'audit (table `audit_log`, schéma partagé avec le legacy).
 * Même effet que `audit_log()` côté legacy : une ligne par action utilisateur.
 */
export function writeAudit(
  db: DatabaseSync,
  userId: number,
  action: string,
  entity: string,
  entityId: number,
  details: string,
): void {
  db.prepare(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, details, created_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))`,
  ).run(userId, action, entity, entityId, details);
}
