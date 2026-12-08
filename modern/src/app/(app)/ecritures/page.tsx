import Link from "next/link";
import { redirect } from "next/navigation";
import { getEntry, listActiveJournals, listEntries, type EntryPage } from "@/lib/entries";
import { formatDate, formatMoney } from "@/lib/format";
import EntryView from "./EntryView";

/** Messages d'erreur de redirection, identiques au legacy (flash). */
const ERROR_MESSAGES: Record<string, string> = {
  introuvable: "Pièce introuvable.",
};

const linkClass = "text-tomato-600 hover:underline";

/** Liens de pagination, comme `pagination_links()` du legacy (rien si une seule page). */
function Pagination({
  pagination,
  journalId,
  search,
}: {
  pagination: EntryPage;
  journalId: string;
  search: string;
}) {
  if (pagination.totalPages <= 1) return null;

  const base = `/ecritures?journal_id=${encodeURIComponent(journalId)}&search=${encodeURIComponent(search)}`;
  const pages = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
      {pagination.hasPrev && (
        <Link href={`${base}&page=${pagination.page - 1}`} className={linkClass}>
          « Précédent
        </Link>
      )}
      {pages.map((n) =>
        n === pagination.page ? (
          <span key={n} className="font-bold">
            {n}
          </span>
        ) : (
          <Link key={n} href={`${base}&page=${n}`} className={linkClass}>
            {n}
          </Link>
        ),
      )}
      {pagination.hasNext && (
        <Link href={`${base}&page=${pagination.page + 1}`} className={linkClass}>
          Suivant »
        </Link>
      )}
    </div>
  );
}

export default async function EcrituresPage({
  searchParams,
}: {
  searchParams: Promise<{
    id?: string;
    succes?: string;
    erreur?: string;
    journal_id?: string;
    search?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;

  // Consultation (`?id=<id>`), comme `edit.php?id=` du legacy.
  if (params.id !== undefined) {
    // intval() du legacy : 0 (ou non numérique) renvoie vers la saisie, comme edit.php sans id.
    const id = Number.parseInt(params.id, 10) || 0;
    if (id <= 0) redirect("/ecritures/nouvelle");
    const entry = getEntry(id);
    if (!entry) redirect("/ecritures?erreur=introuvable");
    return <EntryView header={entry.header} lines={entry.lines} saved={params.succes === "enregistree"} />;
  }

  const errorText = params.erreur ? ERROR_MESSAGES[params.erreur] : undefined;
  const journalId = params.journal_id ?? "";
  const search = params.search ?? "";
  // intval() du legacy : une valeur non numérique vaut 0, donc page 1.
  const requestedPage = Number.parseInt(params.page ?? "1", 10) || 0;

  const journals = listActiveJournals();
  const pagination = listEntries({ journalId, search }, requestedPage);

  return (
    <div>
      {errorText && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Toutes les Écritures</h1>
        <Link
          href="/ecritures/nouvelle"
          className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700"
        >
          Nouvelle écriture
        </Link>
      </div>

      <form method="get" action="/ecritures" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="journal_id" className="mb-1 block text-sm font-medium text-gray-700">
            Journal :
          </label>
          <select
            id="journal_id"
            name="journal_id"
            defaultValue={journalId}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">Tous</option>
            {journals.map((j) => (
              <option key={j.id} value={j.id}>
                {`${j.code} - ${j.label}`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="search" className="mb-1 block text-sm font-medium text-gray-700">
            Recherche :
          </label>
          <input
            id="search"
            name="search"
            type="text"
            defaultValue={search}
            placeholder="Libellé ou numéro"
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <button type="submit" className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700">
          Filtrer
        </button>
        <Link href="/ecritures" className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Reset
        </Link>
      </form>

      {pagination.rows.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Journal</th>
                <th className="px-4 py-3 font-semibold">N° Pièce</th>
                <th className="px-4 py-3 font-semibold">Libellé</th>
                <th className="px-4 py-3 text-right font-semibold">Débit</th>
                <th className="px-4 py-3 text-right font-semibold">Crédit</th>
                <th className="px-4 py-3 font-semibold">Créé par</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagination.rows.map((e) => (
                <tr key={e.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3">{formatDate(e.entry_date)}</td>
                  <td className="px-4 py-3">{e.journal_code}</td>
                  <td className="px-4 py-3">
                    <Link href={`/ecritures?id=${e.id}`} className={linkClass}>
                      {e.piece_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{e.label}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(e.total_debit)}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(e.total_credit)}</td>
                  <td className="px-4 py-3">{e.created_by_name}</td>
                  <td className="px-4 py-3">
                    <Link href={`/ecritures?id=${e.id}`} className={linkClass}>
                      Voir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 text-gray-600">Aucune écriture trouvée.</p>
      )}

      <Pagination pagination={pagination} journalId={journalId} search={search} />

      <p className="mt-4 text-sm text-gray-600">Total : {pagination.total} écritures</p>
    </div>
  );
}
