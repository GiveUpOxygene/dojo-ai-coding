/**
 * Équivalents des fonctions PHP utilisées par le legacy, pour reproduire
 * exactement ses règles de validation et de normalisation.
 */

/** `empty()` de PHP : la chaîne vide ET la chaîne "0" sont vides. */
export function phpEmpty(value: string): boolean {
  return value === "" || value === "0";
}

/** Vérité de PHP appliquée à une valeur de formulaire (ex. case cochée). */
export function phpTruthy(value: string): boolean {
  return !phpEmpty(value);
}

/** `strtoupper()` de PHP : ne convertit que les lettres ASCII a-z. */
export function asciiUpper(value: string): string {
  return value.replace(/[a-z]/g, (c) => c.toUpperCase());
}

/** `trim()` de PHP : espaces, tabulations, retours à la ligne, \0 et \x0B aux extrémités. */
export function phpTrim(value: string): string {
  return value.replace(/^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g, "");
}

/**
 * `parse_number()` du legacy puis `floatval()` : virgule remplacée par un point, espaces
 * retirés, préfixe numérique lu, sinon 0 (une valeur vide ou non numérique vaut 0).
 */
export function parseNumber(value: string): number {
  if (phpEmpty(value)) return 0;
  const cleaned = value.replace(/,/g, ".").replace(/ /g, "");
  const m = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(cleaned);
  return m ? Number(m[0]) : 0;
}

/**
 * `parse_date()` du legacy : DD/MM/YYYY → YYYY-MM-DD ; YYYY-MM-DD renvoyé tel quel
 * (sans contrôle de calendrier) ; autre valeur ou vide → null.
 */
export function parseDateFr(value: string): string | null {
  if (phpEmpty(value)) return null;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return null;
}
