"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { asciiUpper, phpEmpty, phpTruthy } from "@/lib/legacy";
import {
  countEntriesInJournal,
  deleteJournal,
  insertJournal,
  journalCodeExists,
  updateJournal,
  type JournalInput,
} from "@/lib/journals";

/** État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy). */
export type JournalFormState = { errors?: string[] };

/**
 * Crée ou modifie un journal (cf. docs/issues/journaux/PRD.md).
 * Le mode vient du champ caché `action` (« create » ou « update »), comme le legacy.
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function saveJournalAction(
  _prev: JournalFormState,
  formData: FormData,
): Promise<JournalFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const isUpdate = formData.get("action") === "update";
  // intval() du legacy : 0 pour une valeur non numérique (et à la création).
  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;

  const code = asciiUpper(String(formData.get("code") ?? "").trim());
  const label = String(formData.get("label") ?? "").trim();
  const sequencePrefix = asciiUpper(String(formData.get("sequence_prefix") ?? "").trim());
  // intval() du legacy, puis ramené à 1 si < 1 (valeur non numérique comprise).
  let nextNumber = Number.parseInt(String(formData.get("next_number") ?? "0"), 10) || 0;
  if (nextNumber < 1) nextNumber = 1;
  const isActive = phpTruthy(String(formData.get("is_active") ?? "")) ? 1 : 0;

  const errors: string[] = [];
  if (phpEmpty(code)) errors.push("Le code est obligatoire.");
  if (phpEmpty(label)) errors.push("Le libellé est obligatoire.");
  if (phpEmpty(sequencePrefix)) errors.push("Le préfixe est obligatoire.");
  if (journalCodeExists(code, id)) errors.push("Ce code de journal existe déjà.");

  if (errors.length > 0) return { errors };

  const input: JournalInput = {
    code,
    label,
    sequence_prefix: sequencePrefix,
    next_number: nextNumber,
    is_active: isActive,
  };

  if (isUpdate) {
    updateJournal(id, input, session.uid);
    redirect("/admin/journaux?succes=updated");
  }

  insertJournal(input, session.uid);
  redirect("/admin/journaux?succes=created");
}

/**
 * Supprime un journal (cf. PRD, « Suppression »). L'interdit « contient des écritures »
 * est refait côté serveur. Les erreurs redirigent avec `?erreur=`, le succès avec `?succes=deleted`.
 */
export async function deleteJournalAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;

  if (countEntriesInJournal(id) > 0) {
    redirect("/admin/journaux?erreur=ecritures");
  }

  deleteJournal(id, session.uid);
  redirect("/admin/journaux?succes=deleted");
}
