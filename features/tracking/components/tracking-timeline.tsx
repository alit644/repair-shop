import {
  REPAIR_STATUS_META,
  REPAIR_STATUSES,
} from "@/features/repairs/types";
import { PUBLIC_STAGE_DESCRIPTIONS, type PublicRepair } from "../types";

type TrackingTimelineProps = {
  repair: PublicRepair;
};

function formatArabicDate(date: Date): string {
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function TrackingTimeline({ repair }: TrackingTimelineProps) {
  const currentMeta = REPAIR_STATUS_META[repair.status];

  return (
    <div className="space-y-6">
      {/* بطاقة ملخص الجهاز والمرحلة الحالية */}
      <section
        aria-labelledby="device-summary-heading"
        className="relative overflow-hidden rounded-md border border-line bg-surface"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1.5 ${currentMeta.edgeClass}`}
        />

        <div className="space-y-5 py-6 pr-6 pl-5 sm:pr-7 sm:pl-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="space-y-1">
              <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
                REPAIR TICKET // PUBLIC STATUS
              </p>
              <p
                dir="ltr"
                className="font-mono text-xl font-bold tracking-wider text-accent"
              >
                {repair.trackingCode}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-semibold ${currentMeta.badgeClass}`}
            >
              <span className="font-mono text-xs opacity-80">
                {currentMeta.step}
              </span>
              <span>{currentMeta.label}</span>
            </span>
          </div>

          <div className="space-y-2">
            <h1
              id="device-summary-heading"
              className="text-2xl font-bold leading-snug text-ink"
            >
              {repair.deviceModel}
            </h1>
            <p className="max-w-prose text-base leading-relaxed text-ink-secondary">
              {PUBLIC_STAGE_DESCRIPTIONS[repair.status]}
            </p>
          </div>

          {/* شرطات معايرة سريعة للمراحل الخمس */}
          <div
            className="grid grid-cols-5 gap-1.5 pt-1"
            aria-label={`تم إنجاز المرحلة ${currentMeta.order} من 5`}
          >
            {REPAIR_STATUSES.map((stepStatus, idx) => {
              const reached = idx + 1 <= currentMeta.order;
              return (
                <span
                  key={stepStatus}
                  aria-hidden="true"
                  className={`h-2 rounded-xs ${
                    reached ? currentMeta.pipClass : "bg-line"
                  }`}
                />
              );
            })}
          </div>

          {/* بيانات الوصل الآمنة */}
          <dl className="grid grid-cols-1 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-3">
            <div className="space-y-1">
              <dt className="text-ink-muted">تاريخ الاستلام</dt>
              <dd className="font-medium text-ink">
                {formatArabicDate(repair.createdAt)}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-ink-muted">آخر تحديث</dt>
              <dd className="font-medium text-ink">
                {formatArabicDate(repair.updatedAt)}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-ink-muted">التكلفة التقديرية</dt>
              <dd className="font-mono font-semibold tabular-nums text-ink">
                {repair.estimatedCost !== null
                  ? `${repair.estimatedCost.toLocaleString("en-US")} ر.س`
                  : "تُحدَّد بعد الفحص"}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ملاحظة الفني للزبون (إن وُجدت) */}
      {repair.customerNote && (
        <section
          aria-labelledby="customer-note-heading"
          className="rounded-md border border-line-strong bg-surface-raised p-5"
        >
          <p className="font-mono text-xs tracking-wider text-accent uppercase">
            TECHNICIAN UPDATE
          </p>
          <h2
            id="customer-note-heading"
            className="mt-1 text-base font-bold text-ink"
          >
            ملاحظة الورشة لك
          </h2>
          <p className="mt-2 max-w-prose text-base leading-relaxed text-ink-secondary">
            {repair.customerNote}
          </p>
        </section>
      )}

      {/* الخط الزمني للمراحل الخمس */}
      <section
        aria-labelledby="timeline-heading"
        className="rounded-md border border-line bg-surface p-5 sm:p-6"
      >
        <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 id="timeline-heading" className="text-lg font-bold text-ink">
            مسار الصيانة
          </h2>
          <span className="font-mono text-xs text-ink-muted">
            STEP {currentMeta.step} / 05
          </span>
        </div>

        <ol className="space-y-0">
          {REPAIR_STATUSES.map((status, idx) => {
            const meta = REPAIR_STATUS_META[status];
            const isCompleted = meta.order < currentMeta.order;
            const isCurrent = meta.order === currentMeta.order;
            const isLast = idx === REPAIR_STATUSES.length - 1;

            return (
              <li
                key={status}
                aria-current={isCurrent ? "step" : undefined}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {/* الخط العمودي الواصل بين المراحل */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-8 right-[1.0625rem] bottom-0 w-px ${
                      isCompleted ? "bg-line-strong" : "bg-line"
                    }`}
                  />
                )}

                {/* مؤشر رقم المرحلة */}
                <div
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                    isCurrent
                      ? meta.badgeClass
                      : isCompleted
                        ? "border-line-strong bg-surface-raised text-ink"
                        : "border-line bg-ground text-ink-muted"
                  }`}
                >
                  {isCompleted ? "✓" : meta.step}
                </div>

                {/* نص المرحلة */}
                <div className="min-w-0 flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-base font-semibold ${
                        isCurrent || isCompleted
                          ? "text-ink"
                          : "text-ink-muted"
                      }`}
                    >
                      {meta.label}
                    </h3>

                    {isCurrent && (
                      <span className="rounded border border-line-strong bg-ground px-2 py-0.5 text-xs font-medium text-accent">
                        المرحلة الحالية
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 max-w-prose text-sm leading-relaxed ${
                      isCurrent ? "text-ink-secondary" : "text-ink-muted"
                    }`}
                  >
                    {PUBLIC_STAGE_DESCRIPTIONS[status]}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
