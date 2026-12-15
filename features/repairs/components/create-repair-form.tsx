"use client";

import { useActionState, useEffect, useState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import type { UserRole } from "@/db/schema";
import { createRepairAction } from "../actions";
import type { TechnicianOption } from "../types";

type CreateRepairFormProps = {
  userRole: UserRole;
  technicians: TechnicianOption[];
};

const inputBaseClass =
  "min-h-11 w-full rounded-md border border-line-strong bg-ground px-3.5 py-2 text-base text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none";

export function CreateRepairForm({
  userRole,
  technicians,
}: CreateRepairFormProps) {
  const [state, formAction] = useActionState(createRepairAction, {});
  const [dismissedSuccess, setDismissedSuccess] = useState<string | null>(null);

  const visibleSuccess =
    state.success && state.success !== dismissedSuccess ? state.success : null;

  useEffect(() => {
    if (!state.success) return;

    const timer = setTimeout(() => {
      setDismissedSuccess(state.success ?? null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [state.success]);

  return (
    <section
      aria-labelledby="intake-heading"
      className="rounded-md border border-line bg-surface"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            INTAKE // NEW TICKET
          </p>
          <h2 id="intake-heading" className="mt-0.5 text-lg font-bold text-ink">
            استلام جهاز جديد
          </h2>
        </div>
        <span className="rounded border border-line-strong bg-ground px-2 py-1 font-mono text-xs text-accent">
          RP-XXXX
        </span>
      </div>

      <form action={formAction} className="space-y-4 p-5" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="customerName"
            className="block text-sm font-medium text-ink-secondary"
          >
            اسم الزبون
          </label>
          <input
            id="customerName"
            name="customerName"
            type="text"
            required
            defaultValue={state.fields?.customerName}
            placeholder="مثال: خالد المنصور"
            className={inputBaseClass}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="customerPhone"
            className="block text-sm font-medium text-ink-secondary"
          >
            رقم الجوال
          </label>
          <input
            id="customerPhone"
            name="customerPhone"
            type="tel"
            dir="ltr"
            required
            defaultValue={state.fields?.customerPhone}
            placeholder="0944123456"
            className={`${inputBaseClass} text-left font-mono`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="deviceModel"
            className="block text-sm font-medium text-ink-secondary"
          >
            نوع وموديل الجهاز
          </label>
          <input
            id="deviceModel"
            name="deviceModel"
            type="text"
            required
            defaultValue={state.fields?.deviceModel}
            placeholder="مثال: iPhone 13 Pro أو Samsung A54"
            className={inputBaseClass}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="issueDescription"
            className="block text-sm font-medium text-ink-secondary"
          >
            وصف العطل الأولي
          </label>
          <textarea
            id="issueDescription"
            name="issueDescription"
            rows={3}
            required
            defaultValue={state.fields?.issueDescription}
            placeholder="مثال: لا يشحن عبر منفذ USB-C مع سخونة خفيفة عند التوصيل"
            className="w-full rounded-md border border-line-strong bg-ground px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="estimatedCost"
              className="block text-sm font-medium text-ink-secondary"
            >
              التكلفة التقديرية بالليرة (اختياري)
            </label>
            <input
              id="estimatedCost"
              name="estimatedCost"
              type="number"
              min={0}
              step={1}
              dir="ltr"
              defaultValue={state.fields?.estimatedCost}
              placeholder="150000"
              className={`${inputBaseClass} text-left font-mono`}
            />
          </div>

          {userRole === "admin" && (
            <div className="space-y-1.5">
              <label
                htmlFor="technicianId"
                className="block text-sm font-medium text-ink-secondary"
              >
                إسناد إلى تقني
              </label>
              <select
                id="technicianId"
                name="technicianId"
                defaultValue={state.fields?.technicianId ?? ""}
                className={inputBaseClass}
              >
                <option value="">غير مسند بعد</option>
                {technicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-3 text-sm leading-relaxed text-danger"
          >
            {state.error}
          </p>
        )}

        {visibleSuccess && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-md border border-stage-ready-line bg-stage-ready-bg px-3.5 py-2.5 text-sm leading-relaxed text-stage-ready"
          >
            <span>{visibleSuccess}</span>
            <button
              type="button"
              onClick={() => setDismissedSuccess(visibleSuccess)}
              className="min-h-11 shrink-0 px-2 text-xs font-medium text-stage-ready underline underline-offset-4 hover:text-ink"
            >
              إغلاق
            </button>
          </div>
        )}

        <div className="pt-1">
          <SubmitButton
            label="تسجيل استلام الجهاز"
            pendingLabel="جاري تسجيل التذكرة..."
            className="w-full rounded-md bg-accent px-5 py-3 text-base font-semibold text-accent-ink hover:bg-accent-hover"
          />
        </div>
      </form>
    </section>
  );
}
