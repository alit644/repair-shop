"use client";

import { useActionState, useEffect, useState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { generateCustomerNoteAction } from "../actions";

type CustomerNoteGeneratorProps = {
  repairId: number;
  trackingCode: string;
  customerPhone: string;
  initialCustomerNote: string | null;
};

function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // تحويل الرقم المحلي السعودي (مثل 055...) إلى الصيغة الدولية 96655...
  if (digits.startsWith("05") && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }
  return digits;
}

export function CustomerNoteGenerator({
  repairId,
  trackingCode,
  customerPhone,
  initialCustomerNote,
}: CustomerNoteGeneratorProps) {
  const [state, formAction] = useActionState(generateCustomerNoteAction, {});
  const [origin, setOrigin] = useState("");
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const activeCustomerNote = state.customerNote ?? initialCustomerNote;
  const trackingUrl = origin
    ? `${origin}/track/${trackingCode}`
    : `/track/${trackingCode}`;

  const fullWhatsappText = state.whatsappMessage
    ? `${state.whatsappMessage}\n\nرابط المتابعة المباشر:\n${trackingUrl}`
    : null;

  const whatsappHref = fullWhatsappText
    ? `https://wa.me/${sanitizePhoneForWhatsApp(customerPhone)}?text=${encodeURIComponent(fullWhatsappText)}`
    : null;

  async function handleCopyWhatsapp() {
    if (!fullWhatsappText) return;
    try {
      await navigator.clipboard.writeText(fullWhatsappText);
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 2500);
    } catch {
      setCopiedWhatsapp(false);
    }
  }

  return (
    <section
      aria-labelledby="ai-summary-heading"
      className="rounded-md border border-line bg-surface p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <p className="font-mono text-xs tracking-wider text-accent uppercase">
            AI ASSISTANT // CUSTOMER SUMMARY
          </p>
          <h2
            id="ai-summary-heading"
            className="mt-0.5 text-lg font-bold text-ink"
          >
            ملخّص الزبون ورسالة واتساب
          </h2>
        </div>
        <span className="rounded border border-line-strong bg-ground px-2 py-0.5 font-mono text-xs text-ink-muted">
          GEMINI PRO
        </span>
      </div>

      {/* الملخّص الحالي المحفوظ للزبون */}
      {activeCustomerNote && (
        <div className="rounded-md border border-stage-ready-line bg-stage-ready-bg p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-stage-ready">
              الملخّص المحفوظ (يظهر الآن على صفحة الزبون)
            </span>
            <span className="font-mono text-xs text-stage-ready opacity-80">
              LIVE
            </span>
          </div>
          <p className="max-w-prose text-base leading-relaxed text-ink">
            {activeCustomerNote}
          </p>
        </div>
      )}

      {/* نموذج إدخال ملاحظة الفني التقنية */}
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="repairId" value={repairId} />

        <div className="space-y-1.5">
          <label
            htmlFor="technicalNote"
            className="block text-sm font-medium text-ink-secondary"
          >
            ملاحظة الفني التقنية
          </label>
          <textarea
            id="technicalNote"
            name="technicalNote"
            rows={3}
            required
            maxLength={1000}
            defaultValue={state.technicalNote ?? ""}
            placeholder="مثال: IC الشحن تالف ومنفذ USB-C محروق، طلبنا القطعة وتصل غداً، التكلفة 350 ريال"
            className="w-full rounded-md border border-line-strong bg-ground px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
          />
          <p className="text-xs text-ink-muted">
            اكتب التفاصيل التقنية باختصار وسيحوّلها المساعد إلى ملخّص واضح يُحفظ
            تلقائياً في صفحة الزبون + رسالة واتساب جاهزة.
          </p>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-3 text-sm leading-relaxed text-danger"
          >
            {state.error}
          </p>
        )}

        <SubmitButton
          label="توليد وحفظ ملخّص للزبون"
          pendingLabel="جاري التوليد عبر Gemini..."
          className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        />
      </form>

      {/* رسالة واتساب الجاهزة (تظهر بعد التوليد) */}
      {fullWhatsappText && whatsappHref && (
        <div className="space-y-3 rounded-md border border-line-strong bg-ground p-4">
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            WHATSAPP DRAFT
          </p>
          <p className="whitespace-pre-line max-w-prose text-sm leading-relaxed text-ink-secondary">
            {fullWhatsappText}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-stage-ready-line bg-stage-ready-bg px-4 py-2 text-sm font-semibold text-stage-ready transition duration-150 hover:border-stage-ready"
            >
              إرسال عبر واتساب
            </a>
            <button
              type="button"
              onClick={handleCopyWhatsapp}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
            >
              {copiedWhatsapp ? "تم نسخ الرسالة ✓" : "نسخ الرسالة"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
