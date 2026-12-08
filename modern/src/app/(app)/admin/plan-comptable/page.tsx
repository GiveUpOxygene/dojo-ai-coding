import Link from "next/link";
import { getAccount, listAccounts, type AccountPage } from "@/lib/accounts";
import AccountForm from "./AccountForm";
import DeleteAccountButton from "./DeleteAccountButton";
import { importAccountsAction } from "./actions";

/** Messages de succès, identiques au legacy (le code vient de l'URL après redirection). */
const SUCCESS_MESSAGES: Record<string, string> = {
  created: "Compte créé.",
  updated: "Compte mis à jour.",
  deleted: "Compte supprimé.",
};

/** Messages d'erreur de suppression, identiques au legacy. */
const ERROR_MESSAGES: Record<string, string> = {
  ecritures: "Impossible de supprimer : ce compte est utilisé dans des écritures.",
  upload: "Erreur lors de l'upload du fichier.",
};

/** Types de compte, avec le libellé du formulaire legacy. */
const TYPES: { value: string; label: string }[] = [
  { value: "general", label: "Général" },
  { value: "customer", label: "Client" },
  { value: "vendor", label: "Fournisseur" },
];

const linkClass = "text-tomato-600 hover:underline";

/** Liens de pagination, comme `pagination_links()` du legacy (rien si une seule page). */
function Pagination({
  pagination,
  search,
  type,
}: {
  pagination: AccountPage;
  search: string;
  type: string;
}) {
  if (pagination.totalPages <= 1) return null;

  const base = `/admin/plan-comptable?search=${encodeURIComponent(search)}&type=${encodeURIComponent(type)}`;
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

export default async function PlanComptablePage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; type?: string; page?: string; succes?: string; edit?: string; erreur?: string; importes?: string }>;
}) {
  const params = await searchParams;
  // Import : le message reprend le compteur, sans accord (comme le legacy).
  const successText =
    params.succes === "imported"
      ? `${Number.parseInt(params.importes ?? "0", 10) || 0} comptes importés.`
      : params.succes
        ? SUCCESS_MESSAGES[params.succes]
        : undefined;
  const errorText = params.erreur ? ERROR_MESSAGES[params.erreur] : undefined;
  // Mode édition (?edit=<id>). Id inconnu : on retombe en création, comme le legacy.
  const editId = Number.parseInt(params.edit ?? "0", 10) || 0;
  const editAccount = editId ? getAccount(editId) : undefined;
  const search = params.search ?? "";
  const type = params.type ?? "";
  // intval() du legacy : une valeur non numérique vaut 0, donc page 1.
  const requestedPage = Number.parseInt(params.page ?? "1", 10) || 0;
  const pagination = listAccounts({ search, type }, requestedPage);

  return (
    <div>
      <h1 className="text-2xl font-bold">Plan Comptable</h1>

      {successText && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successText}
        </div>
      )}

      {errorText && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="mt-6">
        <AccountForm
          key={editAccount ? `edit-${editAccount.id}` : "create"}
          editAccount={editAccount}
        />
      </div>

      <form method="get" action="/admin/plan-comptable" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="search" className="mb-1 block text-sm font-medium text-gray-700">
            Recherche:
          </label>
          <input
            id="search"
            name="search"
            type="text"
            defaultValue={search}
            placeholder="Code ou libellé"
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium text-gray-700">
            Type:
          </label>
          <select id="type" name="type" defaultValue={type} className="rounded-lg border border-gray-300 px-3 py-2">
            <option value="">Tous</option>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white hover:bg-tomato-700">
          Filtrer
        </button>
        <Link href="/admin/plan-comptable" className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Reset
        </Link>
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Libellé</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Actif</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pagination.rows.map((account) => (
              <tr key={account.id} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3">{account.code}</td>
                <td className="px-4 py-3">{account.label}</td>
                {/* Valeur brute, sans traduction : comme le legacy. */}
                <td className="px-4 py-3">{account.type}</td>
                <td className="px-4 py-3">{account.is_active ? "Oui" : "Non"}</td>
                <td className="space-x-3 px-4 py-3">
                  <Link href={`/admin/plan-comptable?edit=${account.id}`} className={linkClass}>
                    Modifier
                  </Link>
                  {/* Bouton sur toutes les lignes, sans condition : le contrôle est côté serveur (comme le legacy). */}
                  <DeleteAccountButton id={account.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination pagination={pagination} search={search} type={type} />

      <p className="mt-4 text-sm text-gray-600">Total: {pagination.total} comptes</p>

      <form action={importAccountsAction} encType="multipart/form-data" className="mt-8 flex flex-wrap items-center gap-3">
        <label htmlFor="csv_file" className="text-sm font-medium text-gray-700">
          Import CSV:
        </label>
        <input id="csv_file" name="csv_file" type="file" accept=".csv" className="text-sm" />
        <button type="submit" className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
          Importer
        </button>
        <small className="text-gray-500">(Format: code;libelle;type;actif)</small>
      </form>
    </div>
  );
}
