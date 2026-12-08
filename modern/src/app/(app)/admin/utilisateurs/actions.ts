"use server";

import { redirect } from "next/navigation";
import { getSession, hashPassword } from "@/lib/auth";
import { insertUser, usernameExists } from "@/lib/users";

/** État renvoyé au formulaire : aucune redirection en cas d'erreur (comme le legacy). */
export type UserFormState = { errors?: string[] };

/**
 * Crée un utilisateur (cf. docs/issues/utilisateurs/PRD.md, « Validation »).
 * Tous les messages d'erreur sont renvoyés ensemble, dans l'ordre du legacy.
 */
export async function createUserAction(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors: string[] = [];
  if (username === "") errors.push("Le nom d'utilisateur est obligatoire.");
  if (usernameExists(username)) errors.push("Ce nom d'utilisateur existe déjà.");
  // `empty()` en PHP : la chaîne "0" est aussi considérée comme vide.
  if (password === "" || password === "0") {
    errors.push("Le mot de passe est obligatoire pour un nouvel utilisateur.");
  }

  if (errors.length > 0) return { errors };

  insertUser(username, hashPassword(password), session.uid);
  redirect("/admin/utilisateurs?succes=created");
}
