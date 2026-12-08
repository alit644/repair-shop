import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TrackingTimeline } from "@/features/tracking/components/tracking-timeline";
import { getPublicRepairByCode } from "@/features/tracking/queries";

export const metadata: Metadata = {
  title: "تتبّع حالة الصيانة | منضدة الصيانة",
  description: "تابع حالة صيانة جهازك مباشرة عبر رمز التتبّع الخاص بك.",
};

export default function PublicTrackPage({
  params,
}: PageProps<"/track/[code]">) {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex items-center justify-between border-b border-line pb-4">
          <span className="text-base font-bold text-ink">منضدة الصيانة</span>
          <span className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            LIVE TRACKER
          </span>
        </header>

        <Suspense fallback={<TrackingSkeleton />}>
          <TrackingContent params={params} />
        </Suspense>

        <footer className="mt-10 border-t border-line pt-5 text-center text-sm text-ink-muted">
          تتحدّث هذه الصفحة تلقائياً عند انتقال جهازك من مرحلة إلى أخرى في الورشة.
        </footer>
      </div>
    </main>
  );
}

async function TrackingContent({
  params,
}: {
  params: PageProps<"/track/[code]">["params"];
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const repair = await getPublicRepairByCode(normalizedCode);
  if (!repair) {
    notFound();
  }

  return <TrackingTimeline repair={repair} />;
}

function TrackingSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="جاري تحميل حالة الجهاز"
    >
      <div className="h-60 animate-pulse rounded-md border border-line bg-surface" />
      <div className="h-96 animate-pulse rounded-md border border-line bg-surface" />
    </div>
  );
}
