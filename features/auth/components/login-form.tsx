"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { useActionState } from "react";
import { loginUser } from "../actions";



export function LoginForm() {
  const [state,formAction]= useActionState(loginUser, {});
  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-medium text-ink-secondary"
        >
          البريد الوظيفي
        </label>
        <input
          id="email"
          name="email"
          type="email"
          dir="ltr"
          defaultValue={state.fields?.email}
          required
          autoComplete="email"
          placeholder="tech@workshop.local"
          className="min-h-11 w-full rounded-md border border-line-strong bg-ground px-4 py-2.5 text-left text-base text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-ink-secondary"
        >
          كلمة المرور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="min-h-11 w-full rounded-md border border-line-strong bg-ground px-4 py-2.5 text-left text-base text-ink placeholder:text-ink-muted transition duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-danger-line bg-danger-bg px-4 py-3 text-sm leading-relaxed text-danger"
        >
          {state.error}
        </p>
      )}

      <div className="pt-2">
        <SubmitButton
          label="فتح لوحة الورشة"
          pendingLabel="جاري التحقق من الحساب..."
          className="w-full rounded-md bg-accent px-5 py-3 text-base font-semibold text-accent-ink hover:bg-accent-hover"
        />
      </div>
    </form>
  );
}
