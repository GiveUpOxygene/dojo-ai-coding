import { getTrialBalance } from "@/lib/reports";
import { formatMoney } from "@/lib/format";

/**
 * Balance générale, comme `trial_balance.php` du legacy (cf. docs/issues/etats/PRD.md).
 * Pas de filtre. Les comptes aux seuls montants négatifs sont masqués (B-ETA-2).
 */
export default function TrialBalancePage() {
  const balance = getTrialBalance();
  const gap = Math.abs(balance.grandSoldeDebit - balance.grandSoldeCredit);
  const balanced = gap <= 0.01;

  return (
    <div>
      <h1 className="text-2xl font-bold">Balance Générale</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Mouvements Débit</h3>
          <p className="text-2xl font-bold">{formatMoney(balance.grandDebit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Mouvements Crédit</h3>
          <p className="text-2xl font-bold">{formatMoney(balance.grandCredit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Soldes Débiteurs</h3>
          <p className="text-2xl font-bold">{formatMoney(balance.grandSoldeDebit)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm text-gray-600">Total Soldes Créditeurs</h3>
          <p className="text-2xl font-bold">{formatMoney(balance.grandSoldeCredit)}</p>
        </div>
      </div>

      {balance.rows.length > 0 ? (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Compte</th>
                  <th className="px-4 py-3 font-semibold">Libellé</th>
                  <th className="px-4 py-3 text-right font-semibold">Total Débit</th>
                  <th className="px-4 py-3 text-right font-semibold">Total Crédit</th>
                  <th className="px-4 py-3 text-right font-semibold">Solde Débit</th>
                  <th className="px-4 py-3 text-right font-semibold">Solde Crédit</th>
                </tr>
              </thead>
              <tbody>
                {balance.rows.map((row) => (
                  <tr key={row.code} className="border-b border-gray-100 last:border-0">
                    <td className="px-4 py-2">{row.code}</td>
                    <td className="px-4 py-2">{row.label}</td>
                    <td className="px-4 py-2 text-right">{formatMoney(row.total_debit)}</td>
                    <td className="px-4 py-2 text-right">{formatMoney(row.total_credit)}</td>
                    <td className="px-4 py-2 text-right">{row.solde_debit > 0 ? formatMoney(row.solde_debit) : ""}</td>
                    <td className="px-4 py-2 text-right">{row.solde_credit > 0 ? formatMoney(row.solde_credit) : ""}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-gray-200 bg-gray-50 font-semibold">
                <tr>
                  <td colSpan={2} className="px-4 py-3">TOTAUX</td>
                  <td className="px-4 py-3 text-right">{formatMoney(balance.grandDebit)}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(balance.grandCredit)}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(balance.grandSoldeDebit)}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(balance.grandSoldeCredit)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="mt-4">
            {balanced ? (
              <span className="text-green-700">Balance équilibrée</span>
            ) : (
              <span className="text-red-700">{`Attention : écart de ${formatMoney(gap)}`}</span>
            )}
          </p>
        </>
      ) : (
        <p className="mt-8 text-gray-600">Aucune donnée pour les critères sélectionnés.</p>
      )}
    </div>
  );
}
