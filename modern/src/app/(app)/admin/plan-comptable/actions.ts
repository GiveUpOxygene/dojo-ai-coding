"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { accountCodeExists, insertAccount } from "@/lib/accounts";
import { phpEmpty, phpTruthy } from "@/lib/legacy";

/** État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy). */
export type AccountFormState = { errors?: string[] };

/**
 * Crée un compte (cf. docs/issues/plan-comptable/PRD.md, « Saisie » et « Validation »).
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function createAccountAction(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  // Pas de majuscules sur le code (contrairement aux journaux) : seulement trim().
  const code = String(formData.get("code") ?? "").trim();
  const label = String(formData.get("label") ?? "").trim();
  // Type repris sans validation. Un champ absent devient la chaîne 'NULL'
  // (db_escape(null) du legacy) : cas hors formulaire, reproduit tel quel.
  const rawType = formData.get("type");
  const type = rawType === null ? "NULL" : String(rawType);
  const isActive = phpTruthy(String(formData.get("is_active") ?? "")) ? 1 : 0;

  const errors: string[] = [];
  if (phpEmpty(code)) errors.push("Le code est obligatoire.");
  if (phpEmpty(label)) errors.push("Le libellé est obligatoire.");
  if (accountCodeExists(code)) errors.push("Ce code de compte existe déjà.");

  if (errors.length > 0) return { errors };

  insertAccount({ code, label, type, is_active: isActive }, session.uid);
  redirect("/admin/plan-comptable?succes=created");
}
