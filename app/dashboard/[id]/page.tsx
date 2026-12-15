import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireCurrentUser } from "@/features/auth/dal";
import { CustomerNoteGenerator } from "@/features/repairs/components/customer-note-generator";
import { EditRepairForm } from "@/features/repairs/components/edit-repair-form";
import { RepairLogsList } from "@/features/repairs/components/repair-logs-list";
import { RepairStatusSelect } from "@/features/repairs/components/repair-status-select";
import { getRepairById, getTechnicians } from "@/features/repairs/queries";
import { REPAIR_STATUS_META } from "@/features/repairs/types";
import { TrackingQrCard } from "@/features/tracking/components/tracking-qr-card";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "تفاصيل التذكرة | لوحة الورشة",
};

export default function RepairDetailPage({
  params,
}: PageProps<"/dashboard/[id]">) {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink-secondary transition duration-150 hover:border-line-strong hover:text-ink"
          >
            <span aria-hidden="true">→</span>
            <span>العودة إلى منضدة الصيانة</span>
          </Link>
        </div>

        <Suspense fallback={<RepairDetailSkeleton />}>
          <RepairDetailContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function RepairDetailContent({
  params,
}: {
  params: PageProps<"/dashboard/[id]">["params"];
}) {
  const { id } = await params;
  const repairId = Number(id);

  if (!Number.isInteger(repairId) || repairId <= 0) {
    notFound();
  }

  const [user, repair] = await Promise.all([
    requireCurrentUser(),
    getRepairById(repairId),
  ]);
  if (!repair) {
    notFound();
  }

  const technicians = user.role === "admin" ? await getTechnicians() : [];

  const meta = REPAIR_STATUS_META[repair.status];

  return (
    <div className="space-y-6">
      {/* الترويسة الهندسية للتذكرة */}
      <header className="relative overflow-hidden rounded-md border border-line bg-surface">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1.5 ${meta.edgeClass}`}
        />

        <div className="space-y-4 py-5 pr-6 pl-5 sm:pr-7 sm:pl-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <span
                dir="ltr"
                className="font-mono text-lg font-bold tracking-wider text-accent"
              >
                {repair.trackingCode}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
              >
                <span className="font-mono opacity-80">{meta.step}</span>
                <span>{meta.label}</span>
              </span>
            </div>

            <span className="font-mono text-xs text-ink-muted">
              TICKET #{repair.id}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {repair.deviceModel}
            </h1>
            <p className="max-w-prose text-base leading-relaxed text-ink-secondary">
              {repair.issueDescription}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <dt className="text-ink-muted">الزبون</dt>
              <dd className="font-medium text-ink">{repair.customerName}</dd>
            </div>

            <div className="space-y-1">
              <dt className="text-ink-muted">رقم الجوال</dt>
              <dd dir="ltr" className="text-right font-mono text-ink">
                {repair.customerPhone}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-ink-muted">التقني المسؤول</dt>
              <dd className="font-medium text-ink">
                {repair.technicianName ?? "غير مسند"}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-ink-muted">التكلفة التقديرية</dt>
              <dd className="font-mono font-semibold tabular-nums text-ink">
                {repair.estimatedCost !== null
                  ? formatCurrency(repair.estimatedCost)
                  : "غير محددة"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-3 text-xs text-ink-muted">
            <span>تاريخ الاستلام: {formatDateTime(repair.createdAt)}</span>
            <span>آخر تحديث: {formatDateTime(repair.updatedAt)}</span>
          </div>
        </div>
      </header>

      {/* نموذج تعديل بيانات التذكرة (قابل للفتح والإغلاق) */}
      <EditRepairForm
        repair={{
          id: repair.id,
          customerName: repair.customerName,
          customerPhone: repair.customerPhone,
          deviceModel: repair.deviceModel,
          issueDescription: repair.issueDescription,
          estimatedCost: repair.estimatedCost,
          technicianId: repair.technicianId,
        }}
        userRole={user.role}
        technicians={technicians}
      />

      {/* منطقة العمل: مساعد الذكاء الاصطناعي + سجل الحركات + أدوات التحكم والتتبع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <CustomerNoteGenerator
            repairId={repair.id}
            trackingCode={repair.trackingCode}
            customerPhone={repair.customerPhone}
            initialCustomerNote={repair.customerNote}
          />

          <RepairLogsList logs={repair.logs} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6">
          <RepairStatusSelect repairId={repair.id} status={repair.status} />
          <TrackingQrCard
            trackingCode={repair.trackingCode}
            deviceModel={repair.deviceModel}
            customerName={repair.customerName}
            customerPhone={repair.customerPhone}
          />
        </aside>
      </div>
    </div>
  );
}

function RepairDetailSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="جاري تحميل تفاصيل التذكرة"
    >
      <div className="h-56 animate-pulse rounded-md border border-line bg-surface" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="h-80 animate-pulse rounded-md border border-line bg-surface" />
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-md border border-line bg-surface" />
          <div className="h-44 animate-pulse rounded-md border border-line bg-surface" />
        </div>
      </div>
    </div>
  );
}
