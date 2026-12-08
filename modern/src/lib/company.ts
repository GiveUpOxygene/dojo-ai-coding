import { getDb } from "@/lib/db";

/** Paramètres de la société (table `company`, ligne id = 1). Cf. docs/issues/societe/PRD.md. */
export type Company = {
  currency: string;
  fiscal_year_start: string; // YYYY-MM-DD
  fiscal_year_end: string; // YYYY-MM-DD
};

/** Devises proposées par la page (ordre et libellés identiques au legacy). */
export const CURRENCIES: { code: string; label: string }[] = [
  { code: "EUR", label: "EUR - Euro" },
  { code: "USD", label: "USD - Dollar US" },
  { code: "GBP", label: "GBP - Livre Sterling" },
  { code: "CHF", label: "CHF - Franc Suisse" },
];

/** Valeurs affichées si la ligne `company` n'existe pas (PRD, « Valeurs par défaut »). */
export function defaultCompany(now: Date = new Date()): Company {
  const year = now.getFullYear();
  return {
    currency: "EUR",
    fiscal_year_start: `${year}-01-01`,
    fiscal_year_end: `${year}-12-31`,
  };
}

/** Lit la ligne société, ou null si elle n'existe pas. */
export function getCompany(): Company | null {
  const row = getDb()
    .prepare(
      "SELECT currency, fiscal_year_start, fiscal_year_end FROM company WHERE id = 1",
    )
    .get() as Company | undefined;
  return row ?? null;
}
