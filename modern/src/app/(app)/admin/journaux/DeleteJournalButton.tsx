"use client";

import { deleteJournalAction } from "./actions";

/** Bouton « Supprimer » avec confirmation, comme le legacy (« Supprimer ce journal ? »). */
export default function DeleteJournalButton({ id }: { id: number }) {
  return (
    <form
      action={deleteJournalAction}
      className="inline"
      onSubmit={(e) => {
        if (!window.confirm("Supprimer ce journal ?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-red-600 hover:underline">
        Supprimer
      </button>
    </form>
  );
}
