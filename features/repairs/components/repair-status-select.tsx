"use client";

import { useOptimistic, useState, useTransition } from "react";
import { updateRepairStatusAction } from "../actions";
import {
  REPAIR_STATUS_META,
  REPAIR_STATUSES,
  type RepairStatus,
} from "../types";

type RepairStatusSelectProps = {
  repairId: number;
  status: RepairStatus;
};

export function RepairStatusSelect({
  repairId,
  status,
}: RepairStatusSelectProps) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const meta = REPAIR_STATUS_META[optimisticStatus];

  function handleChange(nextStatus: RepairStatus) {
    setErrorMessage(null);
    startTransition(async () => {
      setOptimisticStatus(nextStatus);
      const result = await updateRepairStatusAction(repairId, nextStatus);
      if (result?.error) {
        setErrorMessage(result.error);
      }
    });
  }

  return (
    <section
      aria-labelledby="status-control-heading"
      className="rounded-md border border-line bg-surface p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            STAGE CONTROL
          </p>
          <h2
            id="status-control-heading"
            className="mt-0.5 text-base font-bold text-ink"
          >
            تحديث مرحلة الصيانة
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
        >
          <span className="font-mono opacity-80">{meta.step}</span>
          <span>{meta.label}</span>
        </span>
      </div>

      {/* شرطات المعايرة الخمس */}
      <div
        className="grid grid-cols-5 gap-1.5"
        aria-label={`المرحلة ${meta.order} من 5`}
      >
        {REPAIR_STATUSES.map((stepStatus, idx) => {
          const reached = idx + 1 <= meta.order;
          return (
            <span
              key={stepStatus}
              aria-hidden="true"
              className={`h-1.5 rounded-xs transition-colors duration-150 ${
                reached ? meta.pipClass : "bg-line"
              }`}
            />
          );
        })}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="detail-status-select"
          className="block text-sm font-medium text-ink-secondary"
        >
          المرحلة الحالية
        </label>
        <select
          id="detail-status-select"
          value={optimisticStatus}
          disabled={isPending}
          onChange={(event) => handleChange(event.target.value as RepairStatus)}
          className="min-h-11 w-full rounded-md border border-line-strong bg-ground px-3.5 py-2 text-base font-medium text-ink transition duration-150 hover:border-accent focus:border-accent focus:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          {REPAIR_STATUSES.map((option) => (
            <option key={option} value={option}>
              {REPAIR_STATUS_META[option].step} —{" "}
              {REPAIR_STATUS_META[option].label}
            </option>
          ))}
        </select>
      </div>

      {isPending && (
        <p role="status" className="font-mono text-xs text-ink-muted">
          جاري تحديث المرحلة وتسجيل الحركة...
        </p>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
        >
          {errorMessage}
        </p>
      )}
    </section>
  );
}
