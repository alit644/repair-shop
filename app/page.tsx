import type { Metadata } from "next";
import Link from "next/link";
import {
  REPAIR_STATUS_META,
  REPAIR_STATUSES,
} from "@/features/repairs/types";
import { TrackingLookupForm } from "@/features/tracking/components/tracking-lookup-form";

export const metadata: Metadata = {
  title: "منضدة الصيانة | تتبّع حالة جهازك",
  description:
    "تابع حالة صيانة جهازك لحظة بلحظة عبر رمز التتبّع أو رمز QR المطبوع على وصل الاستلام.",
};

export default function HomePage() {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* الترويسة العليا */}
        <header className="flex items-center justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-accent"
            />
            <span className="text-base font-bold text-ink">منضدة الصيانة</span>
          </div>

          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-secondary transition duration-150 hover:border-accent hover:text-ink"
          >
            بوابة الطاقم
          </Link>
        </header>

        {/* منطقة التتبّع المركزية */}
        <section
          aria-labelledby="track-hero-heading"
          className="my-12 space-y-8"
        >
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs tracking-wider text-accent uppercase">
              WORKSHOP // LIVE REPAIR TRACKER
            </p>
            <h1
              id="track-hero-heading"
              className="text-3xl font-bold leading-tight text-ink sm:text-4xl"
            >
              تابع حالة صيانة جهازك مباشرة
            </h1>
            <p className="max-w-prose text-base leading-relaxed text-ink-secondary">
              أدخل رمز التتبّع المطبوع على وصل الاستلام لمعرفة المرحلة الحالية
              لجهازك وملاحظات الفني بدون الحاجة لتسجيل دخول.
            </p>
          </div>

          <div className="max-w-xl rounded-md border border-line bg-surface p-5 sm:p-6">
            <TrackingLookupForm />
          </div>

          {/* مسار المراحل الخمس للتوضيح */}
          <div className="space-y-3 pt-2">
            <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
              5-STAGE PIPELINE
            </p>
            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {REPAIR_STATUSES.map((status) => {
                const meta = REPAIR_STATUS_META[status];
                return (
                  <li
                    key={status}
                    className="rounded-md border border-line bg-surface px-3 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted">
                        {meta.step}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${meta.pipClass}`}
                      />
                    </div>
                    <p className="mt-2 text-sm font-medium text-ink-secondary">
                      {meta.label}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* التذييل */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-sm text-ink-muted">
          <span>تتحدّث حالة التذكرة فورياً عند كل خطوة في الورشة.</span>
          <span className="font-mono text-xs">QR · LIVE STATUS</span>
        </footer>
      </div>
    </main>
  );
}
