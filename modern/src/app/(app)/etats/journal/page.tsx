import Link from "next/link";
import { listActiveJournals } from "@/lib/entries";
import { getJournalReport } from "@/lib/reports";
import { formatDate, formatMoney } from "@/lib/format";

const inputClass = "rounded-lg border border-gray-300 px-3 py-2";

/**
 * État du journal, comme `journal.php` du legacy (cf. docs/issues/etats/PRD.md).
 * Les totaux sont ceux des en-têtes de pièces (B-ETA-1).
 */
export default async function JournalReportPage({
  searchParams,
}: {
  searchParams: Promise<{ journal_id?: string }>;
}) {
  const params = await searchParams;
  const journalId = params.journal_id ?? "";
  const journals = listActiveJournals();
  const report = getJournalReport(journalId);

  return (
    <div>
      <h1 className="text-2xl font-bold">État du Journal</h1>

      <form method="get" action="/etats/journal" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="journal_id" className="mb-1 block text-sm font-medium text-gray-700">
            Journal:
          </label>
          <select id="journal_id" name="journal_id" defaultValue={journalId} className={inputClass}>
            <option value="">Tous</option>
            {journals.map((j) => (
              <option key={j.id} value={j.id}>
                {`${j.code} - ${j.label}`}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700">
          Afficher
        </button>
        <Link href="/etats/journal" className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Reset
        </Link>
      </form>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Nb Pièces</h3>
          <p className="text-2xl font-bold">{report.pieceCount}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Débit</h3>
          <p className="text-2xl font-bold">{formatMoney(report.grandDebit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Crédit</h3>
          <p className="text-2xl font-bold">{formatMoney(report.grandCredit)}</p>
        </div>
      </div>

      {report.pieceCount > 0 ? (
        <>
          {report.groups.map((group) => (
            <section key={`${group.journal_code}-${group.pieces[0]?.id ?? 0}`} className="mt-8">
              <h2 className="text-lg font-semibold">{`Journal ${group.journal_code} - ${group.journal_label}`}</h2>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">N° Pièce</th>
                      <th className="px-4 py-3 font-semibold">Compte</th>
                      <th className="px-4 py-3 font-semibold">Libellé</th>
                      <th className="px-4 py-3 text-right font-semibold">Débit</th>
                      <th className="px-4 py-3 text-right font-semibold">Crédit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.pieces.map((piece) => (
                      <PieceRows key={piece.id} piece={piece} />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <div className="mt-6 rounded-lg bg-tomato-700 px-4 py-3 text-white">
            <strong>TOTAL GÉNÉRAL :</strong> Débit : {formatMoney(report.grandDebit)} | Crédit :{" "}
            {formatMoney(report.grandCredit)}
          </div>
        </>
      ) : (
        <p className="mt-8 text-gray-600">Aucune donnée pour les critères sélectionnés.</p>
      )}
    </div>
  );
}

/** Lignes d'une pièce : titre gris, lignes, total pièce (totaux d'en-tête). */
function PieceRows({ piece }: { piece: import("@/lib/reports").JournalReportPiece }) {
  return (
    <>
      <tr className="bg-gray-200">
        <td colSpan={6} className="px-4 py-2">
          <strong>{`${formatDate(piece.entry_date)} - ${piece.piece_number} - ${piece.label}`}</strong>
        </td>
      </tr>
      {piece.lines.map((line, idx) => (
        <tr key={idx} className="border-b border-gray-100">
          <td className="px-4 py-2" />
          <td className="px-4 py-2" />
          <td className="px-4 py-2">{line.account_code}</td>
          <td className="px-4 py-2">{line.label}</td>
          <td className="px-4 py-2 text-right">{line.debit > 0 ? formatMoney(line.debit) : ""}</td>
          <td className="px-4 py-2 text-right">{line.credit > 0 ? formatMoney(line.credit) : ""}</td>
        </tr>
      ))}
      <tr>
        <td colSpan={4} className="px-4 py-2 text-right italic">
          Total pièce :
        </td>
        <td className="px-4 py-2 text-right italic">{formatMoney(piece.total_debit)}</td>
        <td className="px-4 py-2 text-right italic">{formatMoney(piece.total_credit)}</td>
      </tr>
    </>
  );
}
