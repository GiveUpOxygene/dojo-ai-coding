"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveEntryAction, type EntryFormState } from "./actions";

const initialState: EntryFormState = {};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/** Lignes ajoutées au chargement : le legacy appelle `addEntryLine()` deux fois. */
const INITIAL_LINES = 2;

type LineState = { id: number; debit: string; credit: string };

/**
 * `parseFloat() || 0` du JavaScript du legacy (app.js) : la virgule arrête la lecture.
 * Écart connu avec le serveur, qui lit `1,5` comme 1.5 (B-ECR-7).
 */
function legacyFloat(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isNaN(n) ? 0 : n;
}

/**
 * Formulaire de saisie avec lignes dynamiques (comme app.js du legacy).
 * Totaux et indicateur d'équilibre recalculés à chaque saisie ; le serveur reste seul juge.
 * Après une erreur, React réinitialise les champs : les lignes repartent à zéro
 * (B-PLC-1 / B-USR-1).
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
  const nextId = useRef(1);
  const newLine = (): LineState => ({ id: nextId.current++, debit: "", credit: "" });

  const [lines, setLines] = useState<LineState[]>(() =>
    Array.from({ length: INITIAL_LINES }, newLine),
  );

  // Erreur serveur : React vide les champs non contrôlés, on repart d'un formulaire vierge.
  useEffect(() => {
    if (state.errors || state.sqlError) {
      setLines(Array.from({ length: INITIAL_LINES }, newLine));
    }
    // newLine dépend seulement de nextId (ref) : pas besoin de le lister.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const updateLine = (id: number, field: "debit" | "credit", value: string) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));

  const removeLine = (id: number) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const totalDebit = lines.reduce((sum, l) => sum + legacyFloat(l.debit), 0);
  const totalCredit = lines.reduce((sum, l) => sum + legacyFloat(l.credit), 0);
  const balance = totalDebit - totalCredit;
  const balanced = Math.abs(balance) <= 0.01;

  return (
    <form action={formAction} className="mt-6 space-y-6">
      {state.errors && state.errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.join("<br>")}
        </div>
      )}

      {state.sqlError && (
        // Texte brut, comme le `die()` du legacy : pas de mise en forme, retours à la ligne conservés.
        <pre className="whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.sqlError}
        </pre>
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

      <h2 className="text-lg font-semibold">Lignes</h2>
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Compte</th>
              <th className="px-4 py-3 font-semibold">Libellé</th>
              <th className="px-4 py-3 font-semibold">Débit</th>
              <th className="px-4 py-3 font-semibold">Crédit</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr key={line.id} className="border-b border-gray-100 last:border-0">
                {/* Numéro = position dans la liste, renumérotée après suppression (comme le legacy). */}
                <td className="px-4 py-3">{idx + 1}</td>
                <td className="px-4 py-3">
                  <select name={`line_account_${line.id}`} defaultValue="" className={inputClass}>
                    <option value="">--</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {`${a.code} - ${a.label}`}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input name={`line_label_${line.id}`} type="text" className={inputClass} />
                </td>
                <td className="px-4 py-3">
                  <input
                    name={`line_debit_${line.id}`}
                    type="text"
                    value={line.debit}
                    onChange={(e) => updateLine(line.id, "debit", e.target.value)}
                    className={inputClass}
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    name={`line_credit_${line.id}`}
                    type="text"
                    value={line.credit}
                    onChange={(e) => updateLine(line.id, "credit", e.target.value)}
                    className={inputClass}
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    className="rounded-lg border border-red-300 px-3 py-1 text-red-600 hover:bg-red-50"
                  >
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setLines((prev) => [...prev, newLine()])}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          + Ajouter ligne
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-4 text-sm">
        <span>
          Total Débit : <span id="total-debit">{totalDebit.toFixed(2)}</span> EUR
        </span>
        <span>
          Total Crédit : <span id="total-credit">{totalCredit.toFixed(2)}</span> EUR
        </span>
        <span
          id="balance"
          className={`font-semibold ${balanced ? "text-green-700" : "text-red-700"}`}
        >
          {balanced ? "Equilibre" : `Ecart: ${balance.toFixed(2)}`}
        </span>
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
