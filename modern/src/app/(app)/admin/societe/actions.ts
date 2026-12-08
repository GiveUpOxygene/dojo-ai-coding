"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CURRENCIES, parseDate, saveCompany } from "@/lib/company";

/**
 * Enregistre le formulaire Société (cf. docs/issues/societe/PRD.md).
 *
 * En cas d'erreur de validation, aucune écriture n'a lieu et on redirige vers
 * la page avec les codes d'erreur (`?erreur=obligatoires,ordre`). La page
 * recharge alors les valeurs de la base : c'est le comportement legacy (B-SOC-1).
 */
export async function saveCompanyAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const currency = String(formData.get("currency") ?? "");
  const start = parseDate(String(formData.get("fiscal_year_start") ?? ""));
  const end = parseDate(String(formData.get("fiscal_year_end") ?? ""));

  const errors: string[] = [];
  if (!start || !end) errors.push("obligatoires");
  // Reproduit le legacy (B-SOC-2) : une date invalide devient la chaîne 'NULL'
  // (`db_escape(null)`) avant la comparaison de chaînes `début >= fin`.
  if ((start ?? "NULL") >= (end ?? "NULL")) errors.push("ordre");
  if (errors.length > 0) redirect(`/admin/societe?erreur=${errors.join(",")}`);

  // Devise hors liste : impossible depuis le formulaire, on n'écrit rien.
  if (!CURRENCIES.some((c) => c.code === currency)) return;

  saveCompany({ currency, fiscal_year_start: start!, fiscal_year_end: end! }, session.uid);
  redirect("/admin/societe?saved=1");
}
