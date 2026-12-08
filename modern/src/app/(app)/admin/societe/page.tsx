import { CURRENCIES, defaultCompany, getCompany } from "@/lib/company";
import { saveCompanyAction } from "./actions";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/** Messages d'erreur, identiques au legacy. Ordre d'affichage : obligatoires, puis ordre. */
const ERROR_MESSAGES: Record<string, string> = {
  obligatoires: "Les dates de l'exercice sont obligatoires.",
  ordre: "La date de fin doit être postérieure à la date de début.",
};

export default async function SocietePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; erreur?: string }>;
}) {
  const { saved, erreur } = await searchParams;
  const company = getCompany() ?? defaultCompany();

  const errorCodes = (erreur ?? "")
    .split(",")
    .filter((code) => code in ERROR_MESSAGES);
  const errorText = errorCodes.map((code) => ERROR_MESSAGES[code]).join(" ");

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Paramétrage de la Société</h1>

      {saved && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Paramètres de la société enregistrés.
        </div>
      )}

      {errorText && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <form action={saveCompanyAction} className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="currency" className="mb-1 block text-sm font-medium text-gray-700">
            Devise
          </label>
          <select id="currency" name="currency" defaultValue={company.currency} className={inputClass}>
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
              className={inputClass}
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
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white transition hover:bg-tomato-700"
        >
          Enregistrer
        </button>
      </form>
    </div>
  );
}
