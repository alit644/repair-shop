"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import type { UserRole } from "@/db/schema";
import { updateRepairDetailsAction } from "../actions";
import type { TechnicianOption } from "../types";

type EditableRepair = {
  id: number;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  issueDescription: string;
  estimatedCost: number | null;
  technicianId: number | null;
};

type EditRepairFormProps = {
  repair: EditableRepair;
  userRole: UserRole;
  technicians: TechnicianOption[];
};

const inputBaseClass =
  "min-h-11 w-full rounded-md border border-line-strong bg-ground px-3.5 py-2 text-base text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none";

export function EditRepairForm({
  repair,
  userRole,
  technicians,
}: EditRepairFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction] = useActionState(updateRepairDetailsAction, {});

  const defaultEstimatedCost =
    state.fields?.estimatedCost ??
    (repair.estimatedCost !== null ? String(repair.estimatedCost) : "");

  const defaultTechnicianId =
    state.fields?.technicianId ??
    (repair.technicianId !== null ? String(repair.technicianId) : "");

  return (
    <section
      aria-labelledby="edit-repair-heading"
      className="rounded-md border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            TICKET // EDIT DETAILS
          </p>
          <h2
            id="edit-repair-heading"
            className="mt-0.5 text-base font-bold text-ink"
          >
            تعديل بيانات التذكرة
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-ground px-4 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
        >
          {isOpen ? "إغلاق التعديل" : "تعديل التذكرة"}
        </button>
      </div>

      {isOpen && (
        <form
          action={formAction}
          className="space-y-4 border-t border-line p-5 sm:p-6"
          noValidate
        >
          <input type="hidden" name="repairId" value={repair.id} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="edit-customerName"
                className="block text-sm font-medium text-ink-secondary"
              >
                اسم الزبون
              </label>
              <input
                id="edit-customerName"
                name="customerName"
                type="text"
                required
                defaultValue={
                  state.fields?.customerName ?? repair.customerName
                }
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-customerPhone"
                className="block text-sm font-medium text-ink-secondary"
              >
                رقم الجوال
              </label>
              <input
                id="edit-customerPhone"
                name="customerPhone"
                type="tel"
                dir="ltr"
                required
                defaultValue={
                  state.fields?.customerPhone ?? repair.customerPhone
                }
                className={`${inputBaseClass} text-left font-mono`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-deviceModel"
                className="block text-sm font-medium text-ink-secondary"
              >
                نوع وموديل الجهاز
              </label>
              <input
                id="edit-deviceModel"
                name="deviceModel"
                type="text"
                required
                defaultValue={state.fields?.deviceModel ?? repair.deviceModel}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-estimatedCost"
                className="block text-sm font-medium text-ink-secondary"
              >
                التكلفة التقديرية بالليرة (اختياري)
              </label>
              <input
                id="edit-estimatedCost"
                name="estimatedCost"
                type="number"
                min={0}
                step={1}
                dir="ltr"
                defaultValue={defaultEstimatedCost}
                placeholder="اتركه فارغاً إذا لم تُحدَّد بعد"
                className={`${inputBaseClass} text-left font-mono`}
              />
            </div>
          </div>

          {userRole === "admin" && (
            <div className="space-y-1.5 sm:max-w-sm">
              <label
                htmlFor="edit-technicianId"
                className="block text-sm font-medium text-ink-secondary"
              >
                التقني المسؤول
              </label>
              <select
                id="edit-technicianId"
                name="technicianId"
                defaultValue={defaultTechnicianId}
                className={inputBaseClass}
              >
                <option value="">غير مسند</option>
                {technicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="edit-issueDescription"
              className="block text-sm font-medium text-ink-secondary"
            >
              وصف العطل
            </label>
            <textarea
              id="edit-issueDescription"
              name="issueDescription"
              rows={3}
              required
              defaultValue={
                state.fields?.issueDescription ?? repair.issueDescription
              }
              className="w-full rounded-md border border-line-strong bg-ground px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          {state.error && (
            <p
              role="alert"
              className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-3 text-sm leading-relaxed text-danger"
            >
              {state.error}
            </p>
          )}

          {state.success && (
            <p
              role="status"
              className="rounded-md border border-stage-ready-line bg-stage-ready-bg px-3.5 py-3 text-sm leading-relaxed text-stage-ready"
            >
              {state.success}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <SubmitButton
              label="حفظ التعديلات"
              pendingLabel="جاري الحفظ..."
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
            />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-ground px-4 py-2 text-sm font-medium text-ink-secondary transition duration-150 hover:border-line-strong hover:text-ink"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
