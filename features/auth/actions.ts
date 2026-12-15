"use server";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { verifyPassword } from "./password";
import { clearSession, createSession } from "./session";

const INVALID_CREDENTIALS_ERROR = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_IP_LIMIT = 15;
const LOGIN_EMAIL_LIMIT = 8;

export type AuthActionState = {
  error?: string;
  fields?: { email?: string };
};

async function getClientIp(): Promise<string> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return headerStore.get("x-real-ip")?.trim() || "unknown";
}

export async function loginUser(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
      fields: { email },
    };
  }

  const clientIp = await getClientIp();
  const ipKey = `login:ip:${clientIp}`;
  const emailKey = `login:email:${email}`;

  const ipLimit = checkRateLimit(ipKey, {
    limit: LOGIN_IP_LIMIT,
    windowMs: LOGIN_WINDOW_MS,
  });
  const emailLimit = checkRateLimit(emailKey, {
    limit: LOGIN_EMAIL_LIMIT,
    windowMs: LOGIN_WINDOW_MS,
  });

  if (!ipLimit.allowed || !emailLimit.allowed) {
    const waitMinutes = Math.max(
      1,
      Math.ceil(
        Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds) / 60,
      ),
    );
    return {
      error: `تم تجاوز الحد المسموح لمحاولات تسجيل الدخول. يرجى المحاولة بعد ${waitMinutes} دقيقة.`,
      fields: { email },
    };
  }

  // استعلام عن الحساب للتحقق من كلمة المرور
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const isValid = user
    ? await verifyPassword(password, user.passwordHash)
    : false;
  if (!isValid) {
    return { error: INVALID_CREDENTIALS_ERROR, fields: { email } };
  }

  resetRateLimit(emailKey);
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutUser() {
  await clearSession();
  redirect("/login");
}