# Repair Bench — Electronics Repair Workshop Management System

![Repair Bench Overview](./docs/images/01-hero-overview.svg)

A practical full-stack web application for electronics repair shops built with **Next.js 16 (App Router + Cache Components)**, **Drizzle ORM**, **Neon PostgreSQL**, and **Google Gemini (Vercel AI SDK)**.

---

## Visual Showcase

| 01 · Overview & 5-Stage Pipeline | 02 · Bench Dashboard (`/dashboard`) |
| :---: | :---: |
| [![Overview](./docs/images/01-hero-overview.svg)](./docs/images/01-hero-overview.svg) | [![Dashboard](./docs/images/02-dashboard-queue.svg)](./docs/images/02-dashboard-queue.svg) |
| **03 · Gemini AI Summary & Printable QR** | **04 · Public Live Tracker (`/track/[code]`)** |
| [![AI & QR](./docs/images/03-qr-and-ai.svg)](./docs/images/03-qr-and-ai.svg) | [![Public Tracker](./docs/images/04-public-tracker.svg)](./docs/images/04-public-tracker.svg) |

---

## The Problem It Solves

Small and mid-sized repair shops lose hours every week to operational chaos caused by:
- **Paper notebooks and scattered notes:** Misplaced customer details, forgotten fault descriptions, and no clear record of which technician handled a device or when its status changed.
- **Constant "Is my device ready?" phone calls:** Technicians get pulled away from the bench repeatedly just to give status updates.
- **Technical communication gaps:** Short, jargon-heavy technician notes are confusing for customers and slow to rewrite manually.

### How Repair Bench Solves It
1. **Replaces paper with structured digital tickets:** Every intake generates a unique tracking code (`RP-XXXX`) that moves through a clear **5-stage pipeline** (`received` → `diagnosing` → `waiting_parts` → `ready` → `delivered`).
2. **Role-based dashboard (`admin` / `tech`):** Admins oversee all devices and assign technicians, while technicians see only their assigned tickets—with instant status transitions (`useOptimistic`) and non-blocking audit logs (`repair_logs`) recorded via `after()`.
3. **Public live tracking + printable QR receipt:** Staff can print a clean black-and-white receipt with a **QR Code** at intake. Customers scan it to open `/track/[code]` with zero login required and no sensitive data exposed.
4. **AI customer summary (`Gemini Pro` + `Zod`):** Converts rough technician notes with one click into a clear, polite **customer-facing summary** (saved and reflected immediately on `/track/[code]` via `updateTag`) plus a ready-to-send **WhatsApp draft**.

---

## Routes Overview

| Route | Purpose | Rendering |
| --- | --- | --- |
| `/` | Public tracking lookup gateway (`RP-XXXX`) + staff portal link | Static (`○`) |
| `/login` | Staff sign-in portal (Admin & Technicians) | Static (`○`) |
| `/dashboard` | Workshop queue: stage counters, filtering, intake form, optimistic updates | Partial Prerender (`◐`) |
| `/dashboard/[id]` | Full ticket view: audit logs, printable QR receipt, Gemini AI summary | Partial Prerender (`◐`) |
| `/track/[code]` | Public customer status tracker cached with `cacheTag` and instant `updateTag` | Partial Prerender (`◐`) |

---

## Tech Stack & Architecture

- **Framework:** Next.js `16` (`cacheComponents: true`, `partialPrefetching: true`, `proxy.ts`, `after()`, `updateTag()`) + React `19` + TypeScript `5`
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM
- **Auth & Security:** Signed JWT sessions with `jose` (`HS256` + `HttpOnly` cookie), `bcryptjs` password hashing, Zero-Trust DAL (`"use cache: private"` + Safe DTOs)
- **AI & Validation:** Vercel AI SDK (`ai` + `@ai-sdk/google`) + `zod` (Structured Output via `Output.object`)
- **UI & QR:** Tailwind CSS `4` (dark RTL Workshop/CAD Bench design tokens) + `qrcode.react`

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the strict feature-based structure, dependency direction, and security rules.

---

## Local Setup

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables
Create a `.env.local` file in the project root:
```env
DATABASE_URL="postgresql://..."
AUTH_SECRET="your-strong-random-secret"
GOOGLE_GENERATIVE_AI_API_KEY="your-google-ai-studio-key"
# Optional model override (defaults to gemini-2.5-pro)
# GEMINI_MODEL="gemini-2.5-pro"
```

### 3. Push schema and seed sample data (Neon)
```bash
npx drizzle-kit push
npx tsx db/seed.ts
```

Local demo accounts (replace before production deployment):
- **Admin:** `admin@workshop.local` / `admin123`
- **Technician:** `tech@workshop.local` / `tech123`

### 4. Run development server or production build
```bash
pnpm dev
# Production verification:
npx next typegen && npx tsc --noEmit && pnpm build && pnpm start
```
