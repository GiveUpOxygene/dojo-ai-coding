import { CURRENCIES, defaultCompany, getCompany } from "@/lib/company";

export default function SocietePage() {
  const company = getCompany() ?? defaultCompany();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Paramétrage de la Société</h1>

      <form className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="currency" className="mb-1 block text-sm font-medium text-gray-700">
            Devise
          </label>
          <select
            id="currency"
            name="currency"
            defaultValue={company.currency}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="fiscal_year_start" className="mb-1 block text-sm font-medium text-gray-700">
              Début exercice *
            </label>
            <input
              id="fiscal_year_start"
              name="fiscal_year_start"
              type="date"
              required
              defaultValue={company.fiscal_year_start}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100"
            />
          </div>
          <div>
            <label htmlFor="fiscal_year_end" className="mb-1 block text-sm font-medium text-gray-700">
              Fin exercice *
            </label>
            <input
              id="fiscal_year_end"
              name="fiscal_year_end"
              type="date"
              required
              defaultValue={company.fiscal_year_end}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100"
            />
          </div>
        </div>

        {/* Pas encore branché : l'enregistrement arrive au ticket 02. */}
        <button
          type="button"
          className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white transition hover:bg-tomato-700"
        >
          Enregistrer
        </button>
      </form>
    </div>
  );
}
