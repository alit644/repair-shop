import { eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, type UserRole } from "@/db/schema";
import { getSession } from "./session";

export type SafeUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

// get current user with session using cache
export async function getCurrentUser(): Promise<SafeUser | null> {
  "use cache: private";
  cacheLife({ stale: 60 });

  const session = await getSession();
  if (!session) return null;

  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  return user ?? null;
}

export async function requireCurrentUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
