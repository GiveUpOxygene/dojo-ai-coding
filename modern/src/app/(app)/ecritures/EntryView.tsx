import Link from "next/link";
import type { EntryHeader, EntryLine } from "@/lib/entries";
import { formatDate, formatMoney } from "@/lib/format";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-gray-700";

/**
 * Consultation d'une pièce validée (lecture seule), comme `edit.php?id=` du legacy.
 * Aucune action de modification ni de suppression : une écriture validée est figée.
 */
export default function EntryView({
  header,
  lines,
  saved,
}: {
  header: EntryHeader;
  lines: EntryLine[];
  saved: boolean;
}) {
  return (
    <div>
      <h1 className="text-2xl font-bold">Pièce {header.piece_number}</h1>

      {saved && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Écriture enregistrée : {header.piece_number}
        </div>
      )}

      <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
        Cette écriture a été enregistrée et ne peut plus être modifiée.
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">Date</label>
          <input type="text" readOnly value={formatDate(header.entry_date)} className={inputClass} />
        </div>
        <div className="md:col-span-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">Journal</label>
          <input type="text" readOnly value={header.journal_code} className={inputClass} />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">Libellé</label>
          <input type="text" readOnly value={header.label} className={inputClass} />
        </div>
        <div className="md:col-span-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">N° Pièce</label>
          <input type="text" readOnly value={header.piece_number} className={inputClass} />
        </div>
      </div>

      <h2 className="mt-8 text-lg font-semibold">Lignes</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Compte</th>
              <th className="px-4 py-3 font-semibold">Libellé</th>
              <th className="px-4 py-3 text-right font-semibold">Débit</th>
              <th className="px-4 py-3 text-right font-semibold">Crédit</th>
            </tr>
          </thead>
          <tbody>
            {/* Numéro affiché = position dans la liste, comme `$idx + 1` du legacy. */}
            {lines.map((line, idx) => (
              <tr key={idx} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3">{idx + 1}</td>
                <td className="px-4 py-3">{`${line.account_code} - ${line.account_label}`}</td>
                <td className="px-4 py-3">{line.label}</td>
                <td className="px-4 py-3 text-right">{line.debit > 0 ? formatMoney(line.debit) : ""}</td>
                <td className="px-4 py-3 text-right">{line.credit > 0 ? formatMoney(line.credit) : ""}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-gray-200 bg-gray-50 font-semibold">
            <tr>
              <th colSpan={3} className="px-4 py-3 text-left">
                Total
              </th>
              <th className="px-4 py-3 text-right">{formatMoney(header.total_debit)}</th>
              <th className="px-4 py-3 text-right">{formatMoney(header.total_credit)}</th>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-6 flex gap-3">
        <Link href="/ecritures" className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Retour à la liste
        </Link>
        <Link
          href="/ecritures/nouvelle"
          className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700"
        >
          Nouvelle écriture
        </Link>
      </div>
    </div>
  );
}
