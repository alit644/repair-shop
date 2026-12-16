"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { formatCurrency } from "@/lib/format";
import { updateRepairStatusAction } from "../actions";
import { buildDashboardHref } from "../dashboard-url";
import {
  REPAIR_STATUS_META,
  REPAIR_STATUSES,
  type RepairListItem,
  type RepairStatus,
} from "../types";

type RepairsListProps = {
  repairs: RepairListItem[];
  activeStatus?: RepairStatus;
  query?: string;
};

type OptimisticAction = {
  repairId: number;
  nextStatus: RepairStatus;
};

export function RepairsList({
  repairs,
  activeStatus,
  query,
}: RepairsListProps) {
  const [optimisticRepairs, applyOptimisticStatus] = useOptimistic(
    repairs,
    (currentRepairs, action: OptimisticAction) =>
      currentRepairs.map((item) =>
        item.id === action.repairId
          ? { ...item, status: action.nextStatus }
          : item,
      ),
  );

  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleStatusChange(repairId: number, nextStatus: RepairStatus) {
    setErrorMessage(null);
    setPendingId(repairId);

    startTransition(async () => {
      applyOptimisticStatus({ repairId, nextStatus });
      const result = await updateRepairStatusAction(repairId, nextStatus);
      setPendingId(null);

      if (result?.error) {
        setErrorMessage(result.error);
      }
    });
  }

  if (optimisticRepairs.length === 0) {
    const activeLabel = activeStatus
      ? REPAIR_STATUS_META[activeStatus].label
      : null;
    const trimmedQuery = query?.trim() ?? "";
    const hasQuery = trimmedQuery.length > 0;

    const emptyHeading = hasQuery
      ? activeLabel
        ? `لا توجد نتائج لـ «${trimmedQuery}» في مرحلة «${activeLabel}»`
        : `لا توجد نتائج مطابقة لـ «${trimmedQuery}»`
      : activeLabel
        ? `لا توجد أجهزة في مرحلة «${activeLabel}»`
        : "منضدة الصيانة فارغة حالياً";

    const emptyDescription = hasQuery
      ? "تأكد من رمز التتبّع أو رقم الجوال أو الاسم، أو امسح البحث للعودة إلى قائمة التذاكر."
      : activeLabel
        ? "اختر مرحلة أخرى من الشريط العلوي أو اعرض كل الأجهزة لمتابعة التذاكر المفتوحة."
        : "ابدأ بتسجيل أول جهاز من نموذج الاستلام لتظهر تذكرته هنا مع رمز التتبّع.";

    return (
      <section
        aria-label="قائمة أجهزة الصيانة"
        className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-line-strong bg-surface px-6 py-12 text-center"
      >
        <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
          {hasQuery ? "BENCH // NO MATCHES" : "BENCH // EMPTY QUEUE"}
        </p>
        <h2 className="mt-2 text-lg font-bold text-ink">{emptyHeading}</h2>
        <p className="mt-2 max-w-md text-base leading-relaxed text-ink-secondary">
          {emptyDescription}
        </p>
        {hasQuery ? (
          <Link
            href={buildDashboardHref({ status: activeStatus })}
            className="mt-5 inline-flex min-h-11 items-center rounded-md border border-line-strong bg-ground px-4 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
          >
            مسح البحث
          </Link>
        ) : activeStatus ? (
          <Link
            href="/dashboard"
            className="mt-5 inline-flex min-h-11 items-center rounded-md border border-line-strong bg-ground px-4 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
          >
            عرض كل الأجهزة
          </Link>
        ) : null}
      </section>
    );
  }

  return (
    <section aria-label="قائمة أجهزة الصيانة" className="space-y-3">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-md border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="min-h-11 shrink-0 px-2 font-medium text-danger underline underline-offset-4 hover:text-ink"
          >
            إغلاق
          </button>
        </div>
      )}

      <ul className="space-y-3">
        {optimisticRepairs.map((repair) => {
          const meta = REPAIR_STATUS_META[repair.status];
          const isUpdatingThis = isPending && pendingId === repair.id;

          return (
            <li
              key={repair.id}
              className="relative overflow-hidden rounded-md border border-line bg-surface transition duration-150 hover:border-line-strong"
            >
              {/* شريط حالة هندسي على الحافة اليمنى للتذكرة */}
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 right-0 w-1 ${meta.edgeClass}`}
              />

              <div className="space-y-4 py-4 pr-5 pl-4 sm:pr-6 sm:pl-5">
                {/* الصف العلوي: رمز التتبّع + مؤشر المراحل الخمس + الشارة */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/dashboard/${repair.id}`}
                      dir="ltr"
                      className="font-mono text-sm font-semibold tracking-wider text-accent hover:underline"
                    >
                      {repair.trackingCode}
                    </Link>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                    >
                      <span className="font-mono opacity-80">{meta.step}</span>
                      <span>{meta.label}</span>
                    </span>

                    {isUpdatingThis && (
                      <span
                        role="status"
                        className="font-mono text-xs text-ink-muted"
                      >
                        جاري الحفظ...
                      </span>
                    )}
                  </div>

                  {/* مؤشر المراحل الخمس كشرطات معايرة */}
                  <div
                    className="flex items-center gap-1"
                    aria-label={`المرحلة ${meta.order} من 5`}
                  >
                    {REPAIR_STATUSES.map((stepStatus, idx) => {
                      const reached = idx + 1 <= meta.order;
                      return (
                        <span
                          key={stepStatus}
                          aria-hidden="true"
                          className={`h-1.5 w-5 rounded-xs transition-colors duration-150 ${
                            reached ? meta.pipClass : "bg-line"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* المحتوى الرئيسي: موديل الجهاز والعطل */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 max-w-prose space-y-1.5">
                    <h3 className="text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/dashboard/${repair.id}`}
                        className="hover:text-accent"
                      >
                        {repair.deviceModel}
                      </Link>
                    </h3>
                    <p className="text-base leading-relaxed text-ink-secondary">
                      {repair.issueDescription}
                    </p>
                  </div>

                  {/* تغيير الحالة الفوري بـ useOptimistic */}
                  <div className="shrink-0 sm:w-48">
                    <label
                      htmlFor={`status-${repair.id}`}
                      className="mb-1 block text-xs font-medium text-ink-muted"
                    >
                      تحديث المرحلة
                    </label>
                    <select
                      id={`status-${repair.id}`}
                      value={repair.status}
                      disabled={isUpdatingThis}
                      onChange={(event) =>
                        handleStatusChange(
                          repair.id,
                          event.target.value as RepairStatus,
                        )
                      }
                      className="min-h-11 w-full rounded-md border border-line-strong bg-ground px-3 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent focus:border-accent focus:outline-none disabled:cursor-wait disabled:opacity-60"
                    >
                      {REPAIR_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {REPAIR_STATUS_META[statusOption].step} —{" "}
                          {REPAIR_STATUS_META[statusOption].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* الشريط السفلي: بيانات الزبون، التقني، والتكلفة */}
                <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-3 text-sm text-ink-secondary">
                  <div className="flex items-center gap-1.5">
                    <dt className="text-ink-muted">الزبون:</dt>
                    <dd className="font-medium text-ink">
                      {repair.customerName}
                    </dd>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <dt className="text-ink-muted">الجوال:</dt>
                    <dd dir="ltr" className="font-mono text-ink-secondary">
                      {repair.customerPhone}
                    </dd>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <dt className="text-ink-muted">التقني:</dt>
                    <dd className="font-medium text-ink">
                      {repair.technicianName ?? "غير مسند"}
                    </dd>
                  </div>

                  {repair.estimatedCost !== null && (
                    <div className="flex items-center gap-1.5">
                      <dt className="text-ink-muted">التقدير:</dt>
                      <dd className="font-mono font-medium tabular-nums text-ink">
                        {formatCurrency(repair.estimatedCost)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
