"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { createEntry, EntrySqlError, type NewEntryLine } from "@/lib/entries";
import { parseDateFr, parseNumber, phpEmpty, phpTrim } from "@/lib/legacy";

/**
 * État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy).
 * `sqlError` : erreur SQL brute (B-ECR-2), affichée à la place du `die()` du legacy.
 */
export type EntryFormState = { errors?: string[]; sqlError?: string };

/** Lit les lignes `line_<champ>_<index>` dans l'ordre des index (ordre d'envoi du legacy). */
function readLines(formData: FormData) {
  const indexes = new Set<number>();
  for (const key of Array.from(formData.keys())) {
    const m = /^line_(?:account|label|debit|credit)_(\d+)$/.exec(key);
    if (m) indexes.add(Number(m[1]));
  }
  return [...indexes]
    .sort((a, b) => a - b)
    .map((i) => ({
      // intval() du legacy : 0 si absent ou non numérique.
      accountId: Number.parseInt(String(formData.get(`line_account_${i}`) ?? "0"), 10) || 0,
      label: phpTrim(String(formData.get(`line_label_${i}`) ?? "")),
      debit: parseNumber(String(formData.get(`line_debit_${i}`) ?? "")),
      credit: parseNumber(String(formData.get(`line_credit_${i}`) ?? "")),
    }));
}

/**
 * Enregistre une pièce (cf. docs/issues/ecritures/PRD.md, « Saisie » et « Validation »).
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function saveEntryAction(_prev: EntryFormState, formData: FormData): Promise<EntryFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  // intval() du legacy : 0 pour une valeur non numérique ou vide.
  const journalId = Number.parseInt(String(formData.get("journal_id") ?? "0"), 10) || 0;
  // db_escape(parse_date()) : une date absente ou invalide devient la chaîne 'NULL' (B-ECR-5).
  const entryDate = parseDateFr(String(formData.get("entry_date") ?? "")) ?? "NULL";
  const label = phpTrim(String(formData.get("label") ?? ""));

  const errors: string[] = [];
  if (journalId === 0) errors.push("Le journal est obligatoire.");
  // empty('NULL') est faux en PHP : ce contrôle ne se déclenche jamais (B-ECR-5).
  if (phpEmpty(entryDate)) errors.push("La date est obligatoire.");
  if (phpEmpty(label)) errors.push("Le libellé est obligatoire.");

  // Lignes sans compte ignorées, sans numéro (comme `continue` du legacy).
  const lines: NewEntryLine[] = [];
  let totalDebit = 0;
  let totalCredit = 0;
  for (const raw of readLines(formData)) {
    if (raw.accountId === 0) continue;
    const lineNo = lines.length + 1;
    if (raw.debit > 0 && raw.credit > 0) {
      errors.push(`Ligne ${lineNo} : une ligne ne peut avoir à la fois un débit et un crédit.`);
    }
    lines.push({ lineNo, accountId: raw.accountId, label: raw.label, debit: raw.debit, credit: raw.credit });
    totalDebit += raw.debit;
    totalCredit += raw.credit;
  }

  if (lines.length < 2) errors.push("Une pièce doit avoir au moins 2 lignes.");
  // validate_double_entry() : tolérance de 0.01, sur toutes les lignes retenues.
  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    errors.push("La pièce n'est pas équilibrée (débit != crédit).");
  }

  if (errors.length > 0) return { errors };

  let id: number;
  try {
    ({ id } = createEntry({ journalId, entryDate, label, lines, totalDebit, totalCredit }, session.uid));
  } catch (err) {
    // En-tête déjà inséré et numéro consommé : c'est le comportement du legacy (B-ECR-2).
    if (err instanceof EntrySqlError) {
      return { sqlError: `SQL Error: ${err.message}\nQuery: ${err.query}` };
    }
    throw err;
  }
  redirect(`/ecritures?id=${id}&succes=enregistree`);
}
