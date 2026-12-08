"use server";

import { redirect } from "next/navigation";
import { getSession, hashPassword } from "@/lib/auth";
import {
  countEntriesBy,
  deleteUser,
  insertUser,
  updateUser,
  usernameExists,
} from "@/lib/users";

/** État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy). */
export type UserFormState = { errors?: string[] };

/**
 * Crée ou modifie un utilisateur (cf. docs/issues/utilisateurs/PRD.md).
 * Le mode vient du champ caché `action` (« create » ou « update »), comme le legacy.
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function saveUserAction(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const isUpdate = formData.get("action") === "update";
  // intval() du legacy : 0 pour une valeur non numérique (et à la création).
  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors: string[] = [];
  if (username === "") errors.push("Le nom d'utilisateur est obligatoire.");
  if (usernameExists(username, id)) errors.push("Ce nom d'utilisateur existe déjà.");
  // `empty()` en PHP : la chaîne "0" est aussi considérée comme vide.
  if (!isUpdate && (password === "" || password === "0")) {
    errors.push("Le mot de passe est obligatoire pour un nouvel utilisateur.");
  }

  if (errors.length > 0) return { errors };

  // À la modification, le mot de passe n'est changé que s'il est saisi.
  const passwordProvided = password !== "" && password !== "0";
  if (isUpdate) {
    updateUser(id, username, passwordProvided ? hashPassword(password) : null, session.uid);
    redirect("/admin/utilisateurs?succes=updated");
  }

  insertUser(username, hashPassword(password), session.uid);
  redirect("/admin/utilisateurs?succes=created");
}

/**
 * Supprime un utilisateur (cf. PRD, « Suppression »). Les deux interdits sont
 * refaits côté serveur, dans l'ordre du legacy. Les erreurs redirigent avec un
 * code (`?erreur=`), le succès avec `?succes=deleted`.
 */
export async function deleteUserAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const id = Number.parseInt(String(formData.get("id") ?? "0"), 10) || 0;

  if (id === session.uid) {
    redirect("/admin/utilisateurs?erreur=propre");
  }
  if (countEntriesBy(id) > 0) {
    redirect("/admin/utilisateurs?erreur=ecritures");
  }

  deleteUser(id, session.uid);
  redirect("/admin/utilisateurs?succes=deleted");
}
