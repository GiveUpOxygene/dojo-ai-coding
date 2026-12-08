"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CURRENCIES, parseDate, saveCompany } from "@/lib/company";

/**
 * Enregistre le formulaire Société (cf. docs/issues/societe/PRD.md).
 *
 * Garde-fou provisoire (ticket 02) : une saisie invalide n'écrit rien et
 * n'affiche rien. Les messages d'erreur sont traités au ticket 03.
 */
export async function saveCompanyAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const currency = String(formData.get("currency") ?? "");
  const start = parseDate(String(formData.get("fiscal_year_start") ?? ""));
  const end = parseDate(String(formData.get("fiscal_year_end") ?? ""));

  const currencyOk = CURRENCIES.some((c) => c.code === currency);
  if (!currencyOk || !start || !end || start >= end) return;

  saveCompany({ currency, fiscal_year_start: start, fiscal_year_end: end }, session.uid);
  redirect("/admin/societe?saved=1");
}
