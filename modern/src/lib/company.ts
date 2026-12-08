import { getDb } from "@/lib/db";
import { writeAudit } from "@/lib/audit";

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

/**
 * Convertit une date saisie en YYYY-MM-DD (cf. `parse_date()` du legacy) :
 * accepte `DD/MM/YYYY` et `YYYY-MM-DD`, renvoie null pour tout le reste.
 */
export function parseDate(input: string): string | null {
  const fr = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(input);
  if (fr) return `${fr[3]}-${fr[2]}-${fr[1]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
  return null;
}

/**
 * Enregistre les paramètres (ligne id = 1, créée si absente) et écrit l'audit,
 * dans une même transaction. Le nom et `fiscal_year_closed` ne sont pas touchés.
 */
export function saveCompany(input: Company, userId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const exists = db.prepare("SELECT id FROM company WHERE id = 1").get();
    if (exists) {
      db.prepare(
        "UPDATE company SET currency = ?, fiscal_year_start = ?, fiscal_year_end = ? WHERE id = 1",
      ).run(input.currency, input.fiscal_year_start, input.fiscal_year_end);
    } else {
      db.prepare(
        "INSERT INTO company (id, name, currency, fiscal_year_start, fiscal_year_end) VALUES (1, 'Ketchup Compta', ?, ?, ?)",
      ).run(input.currency, input.fiscal_year_start, input.fiscal_year_end);
    }
    writeAudit(db, userId, "UPDATE", "company", 1, "Company settings updated");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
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
