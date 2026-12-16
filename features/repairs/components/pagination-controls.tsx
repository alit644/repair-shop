import Link from "next/link";
import { buildDashboardHref } from "../dashboard-url";
import type { PaginationMeta } from "../queries";
import type { RepairStatus } from "../types";

type PaginationControlsProps = {
  pagination: PaginationMeta;
  activeStatus?: RepairStatus;
  query?: string;
};

type PageItem = number | "start-gap" | "end-gap";

/**
 * Returns a compact page window: first, last, current ±1, with gaps.
 * Example (current 6 of 12): [1, "start-gap", 5, 6, 7, "end-gap", 12]
 */
function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const windowStart = Math.max(2, current - 1);
  const windowEnd = Math.min(total - 1, current + 1);
  const items: PageItem[] = [1];

  if (windowStart > 2) items.push("start-gap");
  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push(page);
  }
  if (windowEnd < total - 1) items.push("end-gap");

  items.push(total);
  return items;
}

const stepBaseClass =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-3.5 text-sm font-medium transition duration-150 ease-out";
const stepEnabledClass =
  "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink";
const stepDisabledClass =
  "cursor-not-allowed border-line bg-ground text-ink-muted opacity-60";

export function PaginationControls({
  pagination,
  activeStatus,
  query,
}: PaginationControlsProps) {
  const { page, pageSize, totalItems, totalPages, hasPreviousPage, hasNextPage } =
    pagination;

  if (totalPages <= 1) {
    return null;
  }

  const hrefFor = (targetPage: number) =>
    buildDashboardHref({ status: activeStatus, query, page: targetPage });

  const rangeStart = (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, totalItems);

  return (
    <nav
      aria-label="التنقّل بين صفحات التذاكر"
      className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-ink-secondary">
        عرض{" "}
        <span dir="ltr" className="font-mono tabular-nums text-ink">
          {rangeStart}–{rangeEnd}
        </span>{" "}
        من{" "}
        <span className="font-mono tabular-nums text-ink">{totalItems}</span>{" "}
        تذكرة
      </p>

      <div className="flex items-center gap-1.5">
        {hasPreviousPage ? (
          <Link href={hrefFor(page - 1)} className={`${stepBaseClass} ${stepEnabledClass}`}>
            <span aria-hidden="true">→</span>
            <span>السابق</span>
          </Link>
        ) : (
          <span aria-disabled="true" className={`${stepBaseClass} ${stepDisabledClass}`}>
            <span aria-hidden="true">→</span>
            <span>السابق</span>
          </span>
        )}

        {/* Mobile: compact "page X / Y" indicator */}
        <span className="px-2 font-mono text-sm tabular-nums text-ink-secondary sm:hidden">
          <span dir="ltr">
            {page} / {totalPages}
          </span>
        </span>

        {/* Tablet & desktop: numbered pages */}
        <ol className="hidden items-center gap-1.5 sm:flex">
          {getPageItems(page, totalPages).map((item) => {
            if (typeof item !== "number") {
              return (
                <li
                  key={item}
                  aria-hidden="true"
                  className="px-1 font-mono text-sm text-ink-muted"
                >
                  …
                </li>
              );
            }

            const isCurrent = item === page;
            return (
              <li key={item}>
                <Link
                  href={hrefFor(item)}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`الصفحة ${item}`}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border font-mono text-sm tabular-nums transition duration-150 ease-out ${
                    isCurrent
                      ? "border-accent bg-surface-raised font-semibold text-accent"
                      : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {item}
                </Link>
              </li>
            );
          })}
        </ol>

        {hasNextPage ? (
          <Link href={hrefFor(page + 1)} className={`${stepBaseClass} ${stepEnabledClass}`}>
            <span>التالي</span>
            <span aria-hidden="true">←</span>
          </Link>
        ) : (
          <span aria-disabled="true" className={`${stepBaseClass} ${stepDisabledClass}`}>
            <span>التالي</span>
            <span aria-hidden="true">←</span>
          </span>
        )}
      </div>
    </nav>
  );
}
