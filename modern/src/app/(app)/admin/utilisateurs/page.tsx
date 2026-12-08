import Link from "next/link";
import { getSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { getUser, listUsers } from "@/lib/users";
import DeleteUserButton from "./DeleteUserButton";
import UserForm from "./UserForm";

/** Messages de succès, identiques au legacy (le code vient de l'URL après redirection). */
const SUCCESS_MESSAGES: Record<string, string> = {
  created: "Utilisateur créé.",
  updated: "Utilisateur mis à jour.",
  deleted: "Utilisateur supprimé.",
};

/** Messages d'erreur de suppression, identiques au legacy. */
const ERROR_MESSAGES: Record<string, string> = {
  propre: "Vous ne pouvez pas supprimer votre propre compte.",
  ecritures: "Impossible de supprimer : cet utilisateur a créé des écritures.",
};

export default async function UtilisateursPage({
  searchParams,
}: {
  searchParams: Promise<{ succes?: string; edit?: string; erreur?: string }>;
}) {
  const { succes, edit, erreur } = await searchParams;
  const successText = succes ? SUCCESS_MESSAGES[succes] : undefined;
  const errorText = erreur ? ERROR_MESSAGES[erreur] : undefined;
  // Mode édition (?edit=<id>). Id inconnu : on retombe en création, comme le legacy.
  const editId = Number.parseInt(edit ?? "0", 10) || 0;
  const editUser = editId ? getUser(editId) : undefined;
  const session = await getSession();
  const users = listUsers();

  return (
    <div>
      <h1 className="text-2xl font-bold">Gestion des Utilisateurs</h1>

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
        {/* key : remonte le formulaire quand on passe de la création à l'édition (pas d'erreur résiduelle). */}
        <UserForm
          key={editUser ? `edit-${editUser.id}` : "create"}
          editUser={editUser}
        />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">ID</th>
              <th className="px-4 py-3 font-semibold">Nom d&apos;utilisateur</th>
              <th className="px-4 py-3 font-semibold">Créé le</th>
              <th className="px-4 py-3 font-semibold">Dernière connexion</th>
              <th className="px-4 py-3 font-semibold">Nb écritures</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = user.id === session?.uid;
              const canDelete = !isSelf && user.entry_count === 0;
              return (
                <tr key={user.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3">{user.id}</td>
                  <td className="px-4 py-3">
                    <strong>{user.username}</strong>
                    {isSelf && <span className="ml-2 text-green-600">(vous)</span>}
                  </td>
                  <td className="px-4 py-3">{formatDateTime(user.created_at)}</td>
                  <td className="px-4 py-3">
                    {user.last_login ? formatDateTime(user.last_login) : "Jamais"}
                  </td>
                  <td className="px-4 py-3">{user.entry_count}</td>
                  <td className="space-x-3 px-4 py-3">
                    <Link
                      href={`/admin/utilisateurs?edit=${user.id}`}
                      className="text-tomato-600 hover:underline"
                    >
                      Modifier
                    </Link>
                    {canDelete && <DeleteUserButton id={user.id} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
