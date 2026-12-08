"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  accountCodeExists,
  countEntryLinesForAccount,
  deleteAccount,
  importAccounts,
  insertAccount,
  parseAccountRows,
  updateAccount,
} from "@/lib/accounts";
import { parseCsv } from "@/lib/csv";
import { phpEmpty, phpTruthy } from "@/lib/legacy";

/** État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy). */
export type AccountFormState = { errors?: string[] };

/**
 * Crée ou modifie un compte (cf. docs/issues/plan-comptable/PRD.md, « Saisie » et « Validation »).
 * Le mode vient du champ caché `action` (« create » ou « update »), comme le legacy.
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function saveAccountAction(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const isUpdate = formData.get("action") === "update";
  // intval() du legacy : 0 pour une valeur non numérique (et à la création).
  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;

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
  if (accountCodeExists(code, id)) errors.push("Ce code de compte existe déjà.");

  if (errors.length > 0) return { errors };

  const input = { code, label, type, is_active: isActive };

  if (isUpdate) {
    updateAccount(id, input, session.uid);
    redirect("/admin/plan-comptable?succes=updated");
  }

  insertAccount(input, session.uid);
  redirect("/admin/plan-comptable?succes=created");
}

/**
 * Supprime un compte (cf. PRD, « Suppression »). L'interdit « utilisé dans des écritures »
 * est refait côté serveur. Les erreurs redirigent avec `?erreur=`, le succès avec `?succes=deleted`.
 */
export async function deleteAccountAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  // intval() du legacy : 0 pour une valeur non numérique.
  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;

  if (countEntryLinesForAccount(id) > 0) {
    redirect("/admin/plan-comptable?erreur=ecritures");
  }

  deleteAccount(id, session.uid);
  redirect("/admin/plan-comptable?succes=deleted");
}

/**
 * Import CSV (cf. PRD, « Import CSV »). Pas de fichier : erreur `?erreur=upload`.
 * Succès : `?succes=imported&importes=N`, le compteur est affiché par la page.
 */
export async function importAccountsAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const file = formData.get("csv_file");
  // Champ vide : le navigateur envoie un fichier sans nom.
  if (!(file instanceof File) || file.name === "") {
    redirect("/admin/plan-comptable?erreur=upload");
  }

  const rows = parseCsv(await file.text(), ";");
  const count = importAccounts(parseAccountRows(rows), session.uid);
  redirect(`/admin/plan-comptable?succes=imported&importes=${count}`);
}
