import Link from "next/link";
import { getSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { listUsers } from "@/lib/users";

export default async function UtilisateursPage() {
  const session = await getSession();
  const users = listUsers();

  return (
    <div>
      <h1 className="text-2xl font-bold">Gestion des Utilisateurs</h1>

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
                    {/* Suppression branchée au ticket 04 : bouton présent, sans effet pour l'instant. */}
                    {canDelete && (
                      <button type="button" className="text-red-600 hover:underline">
                        Supprimer
                      </button>
                    )}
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
