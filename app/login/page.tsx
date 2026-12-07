import type { Metadata } from "next";
import { DeviceBlueprint } from "@/features/auth/components/device-blueprint";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "بوابة الورشة | نظام صيانة الأجهزة",
};

export default function LoginPage() {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ground text-ink font-sans"
    >
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.15fr_1fr]">
        {/* اللوح الأيمن: مخطط CAD للقطع الداخلية للجهاز */}
        <section
          aria-labelledby="workshop-heading"
          className="flex flex-col justify-between border-b border-line px-6 py-8 sm:px-10 lg:border-b-0 lg:border-l lg:px-12 lg:py-12"
        >
          <div className="flex items-center justify-between border-b border-line pb-4">
            <span className="font-mono text-xs tracking-wider text-ink-muted uppercase">
              BENCH // DIAGNOSTIC SCHEMATIC
            </span>
            <span className="font-mono text-xs text-accent">
              STAFF ONLY
            </span>
          </div>

          <div className=" flex flex-1 items-center justify-center">
            <DeviceBlueprint />
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-4">
            <h1
              id="workshop-heading"
              className="text-lg font-bold tracking-tight text-ink"
            >
              منضدة صيانة الأجهزة
            </h1>
            <p className="text-sm text-ink-muted">
              استلام · فحص · تتبّع حيّ عبر QR
            </p>
          </div>
        </section>

        {/* اللوح الأيسر: بوابة الدخول */}
        <section
          aria-labelledby="login-heading"
          className="flex flex-col justify-center bg-surface px-6 py-12 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-sm space-y-8">
            <header className="space-y-2">
              <h2
                id="login-heading"
                className="text-2xl font-bold leading-tight text-ink"
              >
                دخول الطاقم
              </h2>
              <p className="text-base text-ink-secondary">
                سجّل بحساب المدير أو التقني للوصول إلى لوحة الورشة.
              </p>
            </header>

            <LoginForm />

            <footer className="border-t border-line pt-5 text-sm text-ink-muted">
              الزبائن لا يحتاجون حساباً — يفتحون حالة الجهاز مباشرة عبر رمز
              التتبّع أو الـ QR على الوصل.
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}
