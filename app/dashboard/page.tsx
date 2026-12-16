import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { logoutUser } from "@/features/auth/actions";
import { requireCurrentUser } from "@/features/auth/dal";
import { CreateRepairForm } from "@/features/repairs/components/create-repair-form";
import { PaginationControls } from "@/features/repairs/components/pagination-controls";
import { RepairsList } from "@/features/repairs/components/repairs-list";
import { RepairsSearchBar } from "@/features/repairs/components/repairs-search-bar";
import { StatusFilterRail } from "@/features/repairs/components/status-filter-rail";
import {
  getRepairsForCurrentUser,
  getTechnicians,
} from "@/features/repairs/queries";
import { isRepairStatus } from "@/features/repairs/types";

export const metadata: Metadata = {
  title: "لوحة الورشة | نظام صيانة الأجهزة",
};

type DashboardSearchParams = Awaited<PageProps<"/dashboard">["searchParams"]>;

function readFirstParam(
  params: DashboardSearchParams,
  key: string,
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function parsePageParam(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const [user, resolvedSearchParams] = await Promise.all([
    requireCurrentUser(),
    searchParams,
  ]);

  const rawStatus = readFirstParam(resolvedSearchParams, "status");
  const activeStatus = isRepairStatus(rawStatus) ? rawStatus : undefined;
  const searchQuery = readFirstParam(resolvedSearchParams, "q")?.trim() ?? "";
  const requestedPage = parsePageParam(readFirstParam(resolvedSearchParams, "page"));

  const [{ repairs, counts, pagination }, technicians] = await Promise.all([
    getRepairsForCurrentUser({
      status: activeStatus,
      query: searchQuery,
      page: requestedPage,
    }),
    user.role === "admin" ? getTechnicians() : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-8">
      {/* الترويسة الهندسية للورشة */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-wider text-ink-muted uppercase">
            <span>BENCH // ACTIVE QUEUE</span>
            <span aria-hidden="true">·</span>
            <span className="text-accent">
              {user.role === "admin" ? "ADMIN VIEW" : "TECH VIEW"}
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-tight text-ink sm:text-3xl">
            منضدة الصيانة — {user.name}
          </h1>
          <p className="text-sm text-ink-secondary">
            {user.role === "admin"
              ? "تعرض هذه اللوحة جميع الأجهزة في الورشة مع إمكانية الإسناد وتحديث المراحل."
              : "تعرض هذه اللوحة الأجهزة المسندة إليك فقط."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            dir="ltr"
            className="hidden font-mono text-xs text-ink-muted sm:inline"
          >
            {user.email}
          </span>
          <form action={logoutUser}>
            <SubmitButton
              label="تسجيل الخروج"
              pendingLabel="جاري الخروج..."
              className="rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:border-danger-line hover:text-danger"
            />
          </form>
        </div>
      </header>

      {/* شريط المراحل والعدادات المتصل */}
      <StatusFilterRail
        counts={counts}
        activeStatus={activeStatus}
        query={searchQuery}
      />

      {/* منطقة العمل: سجل الأجهزة + لوح استلام جهاز جديد */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
        <div className="min-w-0 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-ink">
              تذاكر الأجهزة على المنضدة
            </h2>
            <span className="font-mono text-xs tabular-nums text-ink-muted">
              {pagination.totalItems} تذكرة
            </span>
          </div>

          <RepairsSearchBar
            initialQuery={searchQuery}
            activeStatus={activeStatus}
            totalResults={pagination.totalItems}
          />

          <RepairsList
            repairs={repairs}
            activeStatus={activeStatus}
            query={searchQuery}
          />

          <PaginationControls
            pagination={pagination}
            activeStatus={activeStatus}
            query={searchQuery}
          />
        </div>

        <aside className="lg:sticky lg:top-6">
          <CreateRepairForm userRole={user.role} technicians={technicians} />
        </aside>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="جاري تحميل اللوحة">
      <div className="flex items-center justify-between border-b border-line pb-6">
        <div className="space-y-2">
          <div className="h-3 w-40 animate-pulse rounded bg-surface-raised" />
          <div className="h-8 w-64 animate-pulse rounded bg-surface-raised" />
        </div>
        <div className="h-11 w-28 animate-pulse rounded-md bg-surface-raised" />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-md border border-line bg-surface"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-md border border-line bg-surface"
            />
          ))}
        </div>
        <div className="h-[34rem] animate-pulse rounded-md border border-line bg-surface" />
      </div>
    </div>
  );
}
