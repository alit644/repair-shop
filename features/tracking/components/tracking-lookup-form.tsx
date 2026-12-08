"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function TrackingLookupForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();

    if (!normalized) {
      setError("أدخل رمز التتبّع المطبوع على وصل الاستلام (مثل RP-1001).");
      return;
    }

    setError(null);
    router.push(`/track/${encodeURIComponent(normalized)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <label
          htmlFor="tracking-code-input"
          className="block text-sm font-medium text-ink-secondary"
        >
          رمز التتبّع
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="tracking-code-input"
            name="code"
            type="text"
            dir="ltr"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (error) setError(null);
            }}
            placeholder="RP-1001"
            autoComplete="off"
            className="min-h-11 flex-1 rounded-md border border-line-strong bg-ground px-4 py-2.5 text-left font-mono text-base uppercase text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-accent px-6 py-2.5 text-base font-semibold text-accent-ink transition duration-150 hover:bg-accent-hover active:translate-y-px"
          >
            متابعة الجهاز
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </form>
  );
}
