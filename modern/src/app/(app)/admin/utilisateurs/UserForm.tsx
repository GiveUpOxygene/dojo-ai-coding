"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveUserAction, type UserFormState } from "./actions";

const initialState: UserFormState = {};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-100";

/**
 * Formulaire de création et de modification (même logique que le legacy).
 * Après une erreur, React réinitialise les champs à leur valeur initiale :
 * en création, la saisie n'est pas reprise ; en édition, le formulaire revient
 * aux valeurs de la base (comportement legacy, B-USR-1).
 */
export default function UserForm({
  editUser,
}: {
  editUser?: { id: number; username: string };
}) {
  const [state, formAction] = useActionState(saveUserAction, initialState);
  const isEdit = editUser !== undefined;

  return (
    <section className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-lg font-semibold">
        {isEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
      </h2>

      {state.errors && state.errors.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.join(" ")}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="action" value={isEdit ? "update" : "create"} />
        <input type="hidden" name="id" value={editUser?.id ?? 0} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="username" className="mb-1 block text-sm font-medium text-gray-700">
              Nom d&apos;utilisateur *
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              defaultValue={editUser?.username ?? ""}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
              {isEdit ? "Mot de passe (laisser vide pour conserver)" : "Mot de passe *"}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required={!isEdit}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-tomato-600 px-4 py-2 font-semibold text-white transition hover:bg-tomato-700"
          >
            {isEdit ? "Mettre à jour" : "Créer"}
          </button>
          {isEdit && (
            <Link href="/admin/utilisateurs" className="text-gray-600 hover:underline">
              Annuler
            </Link>
          )}
        </div>
      </form>
    </section>
  );
}
