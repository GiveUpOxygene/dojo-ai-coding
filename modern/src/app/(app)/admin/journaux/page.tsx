import Link from "next/link";
import { getJournal, listJournals } from "@/lib/journals";
import JournalForm from "./JournalForm";

/** Messages de succès, identiques au legacy (le code vient de l'URL après redirection). */
const SUCCESS_MESSAGES: Record<string, string> = {
  created: "Journal créé.",
  updated: "Journal mis à jour.",
};

export default async function JournauxPage({
  searchParams,
}: {
  searchParams: Promise<{ succes?: string; edit?: string }>;
}) {
  const { succes, edit } = await searchParams;
  const successText = succes ? SUCCESS_MESSAGES[succes] : undefined;
  // Mode édition (?edit=<id>). Id inconnu : on retombe en création, comme le legacy.
  const editId = Number.parseInt(edit ?? "0", 10) || 0;
  const editJournal = editId ? getJournal(editId) : undefined;
  const journals = listJournals();

  return (
    <div>
      <h1 className="text-2xl font-bold">Gestion des Journaux</h1>

      {successText && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successText}
        </div>
      )}

      <div className="mt-6">
        {/* key : remonte le formulaire quand on passe de la création à l'édition (pas d'erreur résiduelle). */}
        <JournalForm
          key={editJournal ? `edit-${editJournal.id}` : "create"}
          editJournal={editJournal}
        />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Libellé</th>
              <th className="px-4 py-3 font-semibold">Préfixe</th>
              <th className="px-4 py-3 font-semibold">Prochain N°</th>
              <th className="px-4 py-3 font-semibold">Nb écritures</th>
              <th className="px-4 py-3 font-semibold">Actif</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {journals.map((journal) => (
              <tr key={journal.id} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3">
                  <strong>{journal.code}</strong>
                </td>
                <td className="px-4 py-3">{journal.label}</td>
                <td className="px-4 py-3">{journal.sequence_prefix}</td>
                <td className="px-4 py-3">{journal.next_number}</td>
                <td className="px-4 py-3">{journal.entry_count}</td>
                <td className="px-4 py-3">{journal.is_active ? "Oui" : "Non"}</td>
                <td className="space-x-3 px-4 py-3">
                  <Link
                    href={`/admin/journaux?edit=${journal.id}`}
                    className="text-tomato-600 hover:underline"
                  >
                    Modifier
                  </Link>
                  {/* Suppression branchée au ticket 04 : bouton présent, sans effet pour l'instant. */}
                  {journal.entry_count === 0 && (
                    <button type="button" className="text-red-600 hover:underline">
                      Supprimer
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-sm text-gray-600">
        <p>
          <strong>Note :</strong> Le format des numéros de pièce est : PRÉFIXE + ANNÉE + &apos;-&apos; +
          NUMÉRO (ex : VE2024-000001)
        </p>
      </div>
    </div>
  );
}
