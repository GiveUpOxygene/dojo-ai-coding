/**
 * Équivalent de `format_datetime()` du legacy : « d/m/Y H:i ».
 *
 * Les dates sont stockées en texte `YYYY-MM-DD HH:MM:SS` (`datetime('now')`,
 * donc UTC) : on reformate ce texte sans conversion de fuseau.
 */
export function formatDateTime(value: string | null): string {
  if (!value) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(value);
  if (!m) return value;
  return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
}

/**
 * Équivalent de `format_money()` du legacy : `number_format($v, 2, ',', ' ') . ' EUR'`.
 * Séparateur de milliers : espace ; décimale : virgule.
 */
export function formatMoney(amount: number, currency = "EUR"): string {
  const [intPart, decPart] = Math.abs(amount).toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const sign = amount < 0 && Number(decPart) !== 0 ? "-" : "";
  return `${sign}${grouped},${decPart} ${currency}`;
}

/**
 * Équivalent de `format_date()` du legacy : « d/m/Y ».
 * Une valeur non reconnue (ex. la chaîne `NULL` de B-ECR-5) donne l'époque, comme
 * `strtotime()` qui renvoie false puis `date()` qui affiche 01/01/1970.
 */
export function formatDate(value: string | null): string {
  if (!value) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return "01/01/1970";
  return `${m[3]}/${m[2]}/${m[1]}`;
}
