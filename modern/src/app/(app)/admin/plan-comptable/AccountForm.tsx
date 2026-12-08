"use client";

import { useActionState } from "react";
import { createAccountAction, type AccountFormState } from "./actions";

const initialState: AccountFormState = {};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/**
 * Formulaire de création. Après une erreur, React réinitialise les champs :
 * la saisie n'est pas reprise (comportement legacy, B-PLC-1).
 */
export default function AccountForm() {
  const [state, formAction] = useActionState(createAccountAction, initialState);

  return (
    <section className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-lg font-semibold">Nouveau compte</h2>

      {state.errors && state.errors.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.join(" ")}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="code" className="mb-1 block text-sm font-medium text-gray-700">
              Code *
            </label>
            <input id="code" name="code" type="text" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="label" className="mb-1 block text-sm font-medium text-gray-700">
              Libellé *
            </label>
            <input id="label" name="label" type="text" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="type" className="mb-1 block text-sm font-medium text-gray-700">
              Type
            </label>
            <select id="type" name="type" className={inputClass}>
              <option value="general">Général</option>
              <option value="customer">Client</option>
              <option value="vendor">Fournisseur</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="is_active" value="1" defaultChecked />
          Actif
        </label>

        <button
          type="submit"
          className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white transition hover:bg-tomato-700"
        >
          Créer
        </button>
      </form>
    </section>
  );
}
