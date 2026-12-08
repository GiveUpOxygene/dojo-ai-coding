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
