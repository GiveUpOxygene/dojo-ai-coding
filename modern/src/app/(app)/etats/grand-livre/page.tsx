import Link from "next/link";
import { listActiveJournals } from "@/lib/entries";
import { getLedgerReport } from "@/lib/reports";
import { formatDate, formatMoney } from "@/lib/format";

const inputClass = "rounded-lg border border-gray-300 px-3 py-2";

/**
 * Grand livre, comme `ledger.php` du legacy (cf. docs/issues/etats/PRD.md).
 * Totaux et soldes calculés sur les lignes (voir B-ETA-1 pour la différence avec le journal).
 */
export default async function LedgerReportPage({
  searchParams,
}: {
  searchParams: Promise<{ account_from?: string; account_to?: string; journal_id?: string }>;
}) {
  const params = await searchParams;
  const filters = {
    accountFrom: params.account_from ?? "",
    accountTo: params.account_to ?? "",
    journalId: params.journal_id ?? "",
  };
  const journals = listActiveJournals();
  const report = getLedgerReport(filters);

  return (
    <div>
      <h1 className="text-2xl font-bold">Grand Livre</h1>

      <form method="get" action="/etats/grand-livre" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="account_from" className="mb-1 block text-sm font-medium text-gray-700">
            Compte de:
          </label>
          <input
            id="account_from"
            name="account_from"
            type="text"
            defaultValue={filters.accountFrom}
            placeholder="101000"
            className={`${inputClass} w-28`}
          />
        </div>
        <div>
          <label htmlFor="account_to" className="mb-1 block text-sm font-medium text-gray-700">
            à :
          </label>
          <input
            id="account_to"
            name="account_to"
            type="text"
            defaultValue={filters.accountTo}
            placeholder="999999"
            className={`${inputClass} w-28`}
          />
        </div>
        <div>
          <label htmlFor="journal_id" className="mb-1 block text-sm font-medium text-gray-700">
            Journal:
          </label>
          <select id="journal_id" name="journal_id" defaultValue={filters.journalId} className={inputClass}>
            <option value="">Tous</option>
            {journals.map((j) => (
              <option key={j.id} value={j.id}>
                {j.code}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700">
          Afficher
        </button>
        <Link href="/etats/grand-livre" className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Reset
        </Link>
      </form>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Débit</h3>
          <p className="text-2xl font-bold">{formatMoney(report.grandDebit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Crédit</h3>
          <p className="text-2xl font-bold">{formatMoney(report.grandCredit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Nb Comptes</h3>
          <p className="text-2xl font-bold">{report.accounts.length}</p>
        </div>
      </div>

      {report.accounts.length > 0 ? (
        report.accounts.map((account) => (
          <section key={account.code} className="mt-8">
            <h2 className="text-lg font-semibold">{`${account.code} - ${account.label}`}</h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Journal</th>
                    <th className="px-4 py-3 font-semibold">N° Pièce</th>
                    <th className="px-4 py-3 font-semibold">Libellé</th>
                    <th className="px-4 py-3 text-right font-semibold">Débit</th>
                    <th className="px-4 py-3 text-right font-semibold">Crédit</th>
                    <th className="px-4 py-3 text-right font-semibold">Solde</th>
                  </tr>
                </thead>
                <tbody>
                  {account.lines.map((line, idx) => (
                    <tr key={idx} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-2">{formatDate(line.entry_date)}</td>
                      <td className="px-4 py-2">{line.journal_code}</td>
                      <td className="px-4 py-2">{line.piece_number}</td>
                      <td className="px-4 py-2">{line.label}</td>
                      <td className="px-4 py-2 text-right">{line.debit > 0 ? formatMoney(line.debit) : ""}</td>
                      <td className="px-4 py-2 text-right">{line.credit > 0 ? formatMoney(line.credit) : ""}</td>
                      <td className="px-4 py-2 text-right">{formatMoney(line.running_balance)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-gray-200 bg-gray-50 font-semibold">
                  <tr>
                    <td colSpan={4} className="px-4 py-3">{`Total ${account.code}`}</td>
                    <td className="px-4 py-3 text-right">{formatMoney(account.total_debit)}</td>
                    <td className="px-4 py-3 text-right">{formatMoney(account.total_credit)}</td>
                    <td className="px-4 py-3 text-right">
                      {formatMoney(account.total_debit - account.total_credit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        ))
      ) : (
        <p className="mt-8 text-gray-600">Aucune donnée pour les critères sélectionnés.</p>
      )}
    </div>
  );
}
