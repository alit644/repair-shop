import Link from "next/link";

export default function TrackNotFound() {
  return (
    <main dir="rtl" className="min-h-screen bg-ground text-ink font-sans">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="w-full rounded-md border border-line bg-surface p-8">
          <p className="font-mono text-xs tracking-wider text-danger uppercase">
            ERROR 404 // TICKET NOT FOUND
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            رمز التتبّع غير موجود
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ink-secondary">
            لم نتمكّن من العثور على تذكرة صيانة بهذا الرمز. تأكد من كتابة الرمز
            المطبوع على وصل الاستلام (مثل{" "}
            <span dir="ltr" className="font-mono text-accent">
              RP-1001
            </span>
            ) أو امسح رمز QR مرة أخرى.
          </p>

          <div className="mt-6 flex justify-center">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-ground px-5 py-2.5 text-sm font-medium text-ink-secondary transition duration-150 hover:border-accent hover:text-ink"
            >
              بوابة طاقم الورشة
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
