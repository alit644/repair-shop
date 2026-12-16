import Form from "next/form";
import Link from "next/link";
import { SubmitButton } from "@/components/ui/submit-button";
import { buildDashboardHref } from "../dashboard-url";
import type { RepairStatus } from "../types";

const SEARCH_MAX_LENGTH = 100;

type RepairsSearchBarProps = {
  initialQuery?: string;
  activeStatus?: RepairStatus;
  totalResults: number;
};

export function RepairsSearchBar({
  initialQuery = "",
  activeStatus,
  totalResults,
}: RepairsSearchBarProps) {
  const hasActiveSearch = initialQuery.trim().length > 0;
  const clearHref = buildDashboardHref({ status: activeStatus });

  return (
    <div className="space-y-2">
      <Form
        action="/dashboard"
        role="search"
        aria-label="البحث في تذاكر الورشة"
        className="flex flex-col gap-2 rounded-md border border-line bg-surface p-2 sm:flex-row sm:items-center"
      >
        {activeStatus && (
          <input type="hidden" name="status" value={activeStatus} />
        )}

        <label htmlFor="dashboard-repair-search" className="sr-only">
          ابحث برمز التتبّع أو اسم الزبون أو رقم الجوال أو موديل الجهاز
        </label>

        <div className="relative flex flex-1 items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="pointer-events-none absolute right-3.5 h-4 w-4 text-ink-muted"
          >
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M13.5 13.5L17 17"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>

          <input
            key={initialQuery}
            id="dashboard-repair-search"
            name="q"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            defaultValue={initialQuery}
            placeholder="رمز التتبّع، الاسم، الجوال، الموديل"
            autoComplete="off"
            maxLength={SEARCH_MAX_LENGTH}
            className="min-h-11 w-full rounded-md border border-line bg-ground pr-10 pl-3 text-base text-ink placeholder:text-ink-muted transition duration-150 ease-out hover:border-line-strong focus:border-accent"
          />
        </div>

        <SubmitButton
          label="بحث"
          pendingLabel="جاري البحث..."
          className="rounded-md border border-line-strong bg-surface-raised px-4 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
        />
      </Form>

      {hasActiveSearch && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 px-1 text-sm text-ink-secondary">
          <p aria-live="polite">
            نتائج البحث عن{" "}
            <span className="font-semibold text-ink">
              &laquo;{initialQuery}&raquo;
            </span>
            :{" "}
            <span className="font-mono font-semibold tabular-nums text-accent">
              {totalResults}
            </span>{" "}
            تذكرة
          </p>
          <Link
            href={clearHref}
            className="inline-flex min-h-11 items-center text-ink-muted underline underline-offset-4 transition duration-150 ease-out hover:text-ink"
          >
            مسح البحث
          </Link>
        </div>
      )}
    </div>
  );
}
