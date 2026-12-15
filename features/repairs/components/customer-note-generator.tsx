"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  generateCustomerNoteAction,
  saveCustomerNoteAction,
} from "../actions";

const emptySubscribe = () => () => {};

type CustomerNoteGeneratorProps = {
  repairId: number;
  trackingCode: string;
  customerPhone: string;
  initialCustomerNote: string | null;
};

type EditorMode = "ai" | "manual";

export function CustomerNoteGenerator({
  repairId,
  trackingCode,
  customerPhone,
  initialCustomerNote,
}: CustomerNoteGeneratorProps) {
  const [aiState, aiFormAction] = useActionState(
    generateCustomerNoteAction,
    {},
  );
  const [manualState, manualFormAction] = useActionState(
    saveCustomerNoteAction,
    {},
  );
  const [mode, setMode] = useState<EditorMode>("ai");
  const [lastSource, setLastSource] = useState<EditorMode | null>(null);

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "",
  );
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const activeCustomerNote =
    lastSource === "manual" && manualState.customerNote !== undefined
      ? manualState.customerNote || null
      : lastSource === "ai" && aiState.customerNote !== undefined
        ? aiState.customerNote
        : initialCustomerNote;

  const trackingUrl = origin
    ? `${origin}/track/${trackingCode}`
    : `/track/${trackingCode}`;

  const fullWhatsappText = aiState.whatsappMessage
    ? `${aiState.whatsappMessage}\n\nرابط المتابعة المباشر:\n${trackingUrl}`
    : null;

  const whatsappHref = fullWhatsappText
    ? buildWhatsAppUrl(customerPhone, fullWhatsappText)
    : null;

  const manualWhatsappHref =
    activeCustomerNote && mode === "manual"
      ? buildWhatsAppUrl(
          customerPhone,
          `تحديث حول جهازك (${trackingCode}):\n${activeCustomerNote}\n\nرابط المتابعة المباشر:\n${trackingUrl}`,
        )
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="font-mono text-xs tracking-wider text-accent uppercase">
            CUSTOMER UPDATE // AI OR MANUAL
          </p>
          <h2
            id="ai-summary-heading"
            className="mt-0.5 text-lg font-bold text-ink"
          >
            ملاحظة الزبون ورسالة واتساب
          </h2>
        </div>

        {/* شريط التبديل بين التوليد بالذكاء الاصطناعي والكتابة اليدوية */}
        <div
          role="tablist"
          aria-label="طريقة كتابة ملاحظة الزبون"
          className="inline-grid grid-cols-2 rounded-md border border-line-strong bg-ground p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "ai"}
            onClick={() => setMode("ai")}
            className={`min-h-11 rounded px-3 text-xs font-semibold transition duration-150 ${
              mode === "ai"
                ? "bg-surface-raised text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            توليد عبر Gemini
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "manual"}
            onClick={() => setMode("manual")}
            className={`min-h-11 rounded px-3 text-xs font-semibold transition duration-150 ${
              mode === "manual"
                ? "bg-surface-raised text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            كتابة يدوية
          </button>
        </div>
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

      {mode === "ai" ? (
        <>
          {/* نموذج إدخال ملاحظة الفني التقنية لتلخيصها عبر Gemini */}
          <form
            action={aiFormAction}
            onSubmit={() => setLastSource("ai")}
            className="space-y-4"
            noValidate
          >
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
                defaultValue={aiState.technicalNote ?? ""}
                placeholder="مثال: IC الشحن تالف ومنفذ USB-C محروق، طلبنا القطعة وتصل غداً، التكلفة 150,000 ل.س"
                className="w-full rounded-md border border-line-strong bg-ground px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
              />
              <p className="text-xs text-ink-muted">
                اكتب التفاصيل التقنية باختصار وسيحوّلها المساعد إلى ملخّص واضح
                يُحفظ تلقائياً في صفحة الزبون + رسالة واتساب جاهزة.
              </p>
            </div>

            {aiState.error && (
              <p
                role="alert"
                className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-3 text-sm leading-relaxed text-danger"
              >
                {aiState.error}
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
        </>
      ) : (
        /* نموذج الحفظ اليدوي المباشر بدون AI */
        <form
          action={manualFormAction}
          onSubmit={() => setLastSource("manual")}
          className="space-y-4"
          noValidate
        >
          <input type="hidden" name="repairId" value={repairId} />

          <div className="space-y-1.5">
            <label
              htmlFor="manualCustomerNote"
              className="block text-sm font-medium text-ink-secondary"
            >
              نص الملاحظة التي تظهر للزبون مباشرة
            </label>
            <textarea
              key={activeCustomerNote ?? "empty-note"}
              id="manualCustomerNote"
              name="customerNote"
              rows={3}
              maxLength={600}
              defaultValue={activeCustomerNote ?? ""}
              placeholder="مثال: تم الانتهاء من فحص الجهاز وتبديل البطارية بنجاح، جهازك جاهز للاستلام اليوم."
              className="w-full rounded-md border border-line-strong bg-ground px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
            />
            <p className="text-xs text-ink-muted">
              يُحفظ هذا النص كما هو على صفحة التتبّع العامة بدون استخدام الذكاء
              الاصطناعي (اتركه فارغاً ثم احفظ لمسح الملاحظة).
            </p>
          </div>

          {manualState.error && (
            <p
              role="alert"
              className="rounded-md border border-danger-line bg-danger-bg px-3.5 py-3 text-sm leading-relaxed text-danger"
            >
              {manualState.error}
            </p>
          )}

          {manualState.success && (
            <p
              role="status"
              className="rounded-md border border-stage-ready-line bg-stage-ready-bg px-3.5 py-3 text-sm leading-relaxed text-stage-ready"
            >
              {manualState.success}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <SubmitButton
              label="حفظ الملاحظة للزبون"
              pendingLabel="جاري الحفظ..."
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
            />

            {manualWhatsappHref && (
              <a
                href={manualWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-stage-ready-line bg-stage-ready-bg px-4 py-2 text-sm font-semibold text-stage-ready transition duration-150 hover:border-stage-ready"
              >
                إرسال التحديث عبر واتساب
              </a>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
