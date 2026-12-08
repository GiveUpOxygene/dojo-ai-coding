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
