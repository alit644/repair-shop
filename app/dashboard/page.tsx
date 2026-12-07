import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { logoutUser } from "@/features/auth/actions";
import { requireCurrentUser } from "@/features/auth/dal";

export const metadata: Metadata = {
  title: "لوحة الورشة | نظام صيانة الأجهزة",
};

export default function DashboardPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  );
}

async function DashboardContent() {
  const user = await requireCurrentUser();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
      <div className="space-y-1">
        <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
          WORKSHOP // {user.role === "admin" ? "ADMIN" : "TECHNICIAN"}
        </p>
        <h1 className="text-2xl font-bold text-ink">
          أهلاً، {user.name}
        </h1>
        <p className="font-mono text-xs text-ink-secondary">{user.email}</p>
      </div>

      <form action={logoutUser}>
        <SubmitButton
          label="تسجيل الخروج"
          pendingLabel="جاري الخروج..."
          className="rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:border-danger-line hover:text-danger"
        />
      </form>
    </header>
  );
}

function DashboardSkeleton() {
  return (
    <div className="h-20 animate-pulse rounded-md border border-line bg-surface" />
  );
}
