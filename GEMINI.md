# GEMINI.md — Project Rules (Next.js 16 + Drizzle + Neon)

> These rules apply automatically to every conversation in this workspace.

## 1. Architecture & Scalability (Mandatory)

Always follow [ARCHITECTURE.md](./ARCHITECTURE.md) strictly before creating, editing, or reviewing any code:

- **Feature-Based Structure:** Keep `app/` thin (routing, layouts, static shells only). Put business logic, queries, Server Actions, and feature components inside `features/<domain>/`.
- **Strict Dependency Direction:**
  - `app/` → imports only from `features/` and `components/ui/`. **Never import `db` directly inside `app/`.**
  - `features/<A>/` → imports from `db/`, `lib/`, and `components/ui/`. Cross-feature access goes only through public entrypoints (e.g., `features/auth/dal.ts`).
  - `db/` and `lib/` → never import from `app/` or `features/`.

## 2. Security & Data Access (Zero-Trust)

- **Safe DTOs Only:** Never `SELECT *` on `users`. Explicitly select safe columns (`id`, `name`, `email`, `role`, `createdAt`) so `passwordHash` never leaves the database layer.
- **Defense in Depth:** `proxy.ts` performs fast optimistic cookie checks only (no DB queries). Every protected query and every `Server Action` must independently verify session, role, and ownership.
- **Never Trust Client Input:** Never read `userId` or `role` from `FormData`; always derive identity from the verified session.

## 3. Next.js 16 & React 19 Conventions

- Read relevant local docs in `node_modules/next/dist/docs/` before using or explaining Next.js 16 APIs.
- `cacheComponents: true` is enabled: keep `page.tsx` as a static shell and wrap all dynamic reads (`cookies()`, `params`, `searchParams`, DB queries) inside `<Suspense>` with a clear fallback.
- Use `"use cache"` + `cacheLife` + `cacheTag` for public/shared data, and `"use cache: private"` in the DAL for session-scoped data. Never put emails, tokens, or secrets in `cacheTag` or cache arguments.
- Server Components by default; add `"use client"` only on leaf interactive components (`useActionState`, `useOptimistic`, `useFormStatus`).
- Put non-blocking side effects (audit logs, notifications) inside `after()` from `next/server`.
- Invalidate cache with `updateTag(...)` after mutations. Never call `redirect()` inside a `try/catch`.

## 4. Workflow & UI Preferences

- Communicate in clear, concise Arabic without fluff.
- For UI work: muted, practical dark theme (`#111315` background, `#171a1d` surfaces, `#24282e` soft borders, RTL Arabic) without generic AI gradients or clutter.
- When the user is building features step-by-step for learning, give small focused tasks (1 file or 1–2 functions at a time) and perform strict `code review` against the checklist in `ARCHITECTURE.md`.
