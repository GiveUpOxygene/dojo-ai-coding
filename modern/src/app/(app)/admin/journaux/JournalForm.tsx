"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveJournalAction, type JournalFormState } from "./actions";

const initialState: JournalFormState = {};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/**
 * Formulaire de création et de modification (même logique que le legacy).
 * Après une erreur, React réinitialise les champs à leur valeur initiale :
 * en création, la saisie n'est pas reprise ; en édition, le formulaire revient
 * aux valeurs de la base (comportement legacy, B-JRN-1).
 */
export default function JournalForm({
  editJournal,
}: {
  editJournal?: {
    id: number;
    code: string;
    label: string;
    sequence_prefix: string;
    next_number: number;
    is_active: number;
  };
}) {
  const [state, formAction] = useActionState(saveJournalAction, initialState);
  const isEdit = editJournal !== undefined;

  return (
    <section className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-lg font-semibold">{isEdit ? "Modifier le journal" : "Nouveau journal"}</h2>

      {state.errors && state.errors.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.join(" ")}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="action" value={isEdit ? "update" : "create"} />
        <input type="hidden" name="id" value={editJournal?.id ?? 0} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="code" className="mb-1 block text-sm font-medium text-gray-700">
              Code *
            </label>
            <input
              id="code"
              name="code"
              type="text"
              maxLength={10}
              required
              defaultValue={editJournal?.code ?? ""}
              className={inputClass}
            />
            <small className="text-gray-500">(ex: VE, AC, BK, OD)</small>
          </div>
          <div>
            <label htmlFor="label" className="mb-1 block text-sm font-medium text-gray-700">
              Libellé *
            </label>
            <input
              id="label"
              name="label"
              type="text"
              required
              defaultValue={editJournal?.label ?? ""}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sequence_prefix" className="mb-1 block text-sm font-medium text-gray-700">
              Préfixe séquence *
            </label>
            <input
              id="sequence_prefix"
              name="sequence_prefix"
              type="text"
              maxLength={10}
              required
              defaultValue={editJournal?.sequence_prefix ?? ""}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="next_number" className="mb-1 block text-sm font-medium text-gray-700">
              Prochain numéro
            </label>
            <input
              id="next_number"
              name="next_number"
              type="number"
              min={1}
              defaultValue={editJournal?.next_number ?? 1}
              className={inputClass}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="is_active"
            value="1"
            defaultChecked={editJournal ? editJournal.is_active === 1 : true}
          />
          Actif
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white transition hover:bg-tomato-700"
          >
            {isEdit ? "Mettre à jour" : "Créer"}
          </button>
          {isEdit && (
            <Link href="/admin/journaux" className="text-gray-600 hover:underline">
              Annuler
            </Link>
          )}
        </div>
      </form>
    </section>
  );
}
