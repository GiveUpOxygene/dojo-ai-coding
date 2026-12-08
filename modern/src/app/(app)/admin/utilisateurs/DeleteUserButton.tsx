"use client";

import { deleteUserAction } from "./actions";

/** Bouton « Supprimer » avec confirmation, comme le legacy (« Supprimer cet utilisateur ? »). */
export default function DeleteUserButton({ id }: { id: number }) {
  return (
    <form
      action={deleteUserAction}
      className="inline"
      onSubmit={(e) => {
        if (!window.confirm("Supprimer cet utilisateur ?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-red-600 hover:underline">
        Supprimer
      </button>
    </form>
  );
}
