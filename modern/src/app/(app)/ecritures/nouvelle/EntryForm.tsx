"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveEntryAction, type EntryFormState } from "./actions";

const initialState: EntryFormState = {};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/** Nombre de lignes de saisie (ticket 03 : lignes fixes ; le ticket 04 les rend dynamiques). */
const LINE_COUNT = 4;

/**
 * Formulaire de saisie (sans JavaScript). Après une erreur, React réinitialise les champs :
 * la saisie n'est pas reprise (même mécanisme que B-PLC-1).
 * Les messages sont joints par `<br>` et affichés tels quels (B-ECR-6).
 */
export default function EntryForm({
  journals,
  accounts,
  today,
}: {
  journals: { id: number; code: string; label: string }[];
  accounts: { id: number; code: string; label: string }[];
  today: string;
}) {
  const [state, formAction] = useActionState(saveEntryAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-6">
      {state.errors && state.errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.join("<br>")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div>
          <label htmlFor="entry_date" className="mb-1 block text-sm font-medium text-gray-700">
            Date *
          </label>
          <input id="entry_date" name="entry_date" type="date" required defaultValue={today} className={inputClass} />
        </div>
        <div>
          <label htmlFor="journal_id" className="mb-1 block text-sm font-medium text-gray-700">
            Journal *
          </label>
          <select id="journal_id" name="journal_id" required defaultValue="" className={inputClass}>
            <option value="">-- Choisir --</option>
            {journals.map((j) => (
              <option key={j.id} value={j.id}>
                {`${j.code} - ${j.label}`}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="label" className="mb-1 block text-sm font-medium text-gray-700">
            Libellé *
          </label>
          <input id="label" name="label" type="text" required className={inputClass} />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Compte</th>
              <th className="px-4 py-3 font-semibold">Libellé</th>
              <th className="px-4 py-3 font-semibold">Débit</th>
              <th className="px-4 py-3 font-semibold">Crédit</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: LINE_COUNT }, (_, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3">{i + 1}</td>
                <td className="px-4 py-3">
                  <select name={`line_account_${i}`} defaultValue="" className={inputClass}>
                    <option value="">--</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {`${a.code} - ${a.label}`}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input name={`line_label_${i}`} type="text" className={inputClass} />
                </td>
                <td className="px-4 py-3">
                  <input name={`line_debit_${i}`} type="text" className={inputClass} />
                </td>
                <td className="px-4 py-3">
                  <input name={`line_credit_${i}`} type="text" className={inputClass} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white transition hover:bg-green-700"
        >
          Enregistrer
        </button>
        <Link href="/ecritures" className="text-gray-600 hover:underline">
          Annuler
        </Link>
      </div>
    </form>
  );
}
