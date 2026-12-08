"use client";

import { deleteAccountAction } from "./actions";

/** Bouton « Supprimer » avec confirmation, comme le legacy (« Supprimer ce compte ? »). */
export default function DeleteAccountButton({ id }: { id: number }) {
  return (
    <form
      action={deleteAccountAction}
      className="inline"
      onSubmit={(e) => {
        if (!window.confirm("Supprimer ce compte ?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-red-600 hover:underline">
        Supprimer
      </button>
    </form>
  );
}
