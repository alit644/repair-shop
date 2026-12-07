"use server"
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "./password";
import { clearSession, createSession } from "./session";

const INVALID_CREDENTIALS_ERROR = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";

export type AuthActionState = {
  error?: string;
  fields?: { email?: string };
};

export async function loginUser(_prevState: AuthActionState,
  formData: FormData): Promise<AuthActionState> {

  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور.", fields: { email } };
  }

  // استعلام عند الفني هل له حساب اول لا - 
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  // فك تشفير 
  const isValid = user
    ? await verifyPassword(password, user.passwordHash)
    : false;
  if (!isValid) {
    return { error: INVALID_CREDENTIALS_ERROR, fields: { email } };
  }

  await createSession(user.id)
  redirect("/dashboard")

}


export async function logoutUser() {
  await clearSession()
  redirect("/login")

}