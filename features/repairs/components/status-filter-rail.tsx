import Link from "next/link";
import { buildDashboardHref } from "../dashboard-url";
import {
  REPAIR_STATUS_META,
  REPAIR_STATUSES,
  type RepairStatus,
  type RepairStatusCounts,
} from "../types";

type StatusFilterRailProps = {
  counts: RepairStatusCounts;
  activeStatus?: RepairStatus;
  query?: string;
};

export function StatusFilterRail({
  counts,
  activeStatus,
  query,
}: StatusFilterRailProps) {
  const isAllActive = !activeStatus;

  return (
    <nav aria-label="فلترة الأجهزة حسب مرحلة الصيانة" className="w-full">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Link
          href={buildDashboardHref({ query })}
          aria-current={isAllActive ? "page" : undefined}
          className={`group flex min-h-11 flex-col justify-between rounded-md border px-3.5 py-3 transition duration-150 ease-out ${
            isAllActive
              ? "border-accent bg-surface-raised text-ink"
              : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tracking-wider text-ink-muted">
              ALL
            </span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isAllActive ? "bg-accent" : "bg-line-strong"
              }`}
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold">كل الأجهزة</span>
            <span className="font-mono text-lg font-semibold tabular-nums text-ink">
              {counts.all}
            </span>
          </div>
        </Link>

        {REPAIR_STATUSES.map((status) => {
          const meta = REPAIR_STATUS_META[status];
          const isActive = activeStatus === status;
          const count = counts[status];

          return (
            <Link
              key={status}
              href={buildDashboardHref({ status, query })}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-11 flex-col justify-between rounded-md border px-3.5 py-3 transition duration-150 ease-out ${
                isActive
                  ? meta.railActiveClass
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs tracking-wider opacity-75">
                  {meta.step}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${meta.pipClass}`}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold">{meta.shortLabel}</span>
                <span className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {count}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
