# Handoff — مشروع نظام ورشة الصيانة (Next.js 16 + Drizzle + Neon)

> **تعليمات للجلسة القادمة (اقرأ هذا الملف مع `PLAN.md` و `ARCHITECTURE.md` قبل الرد):**
> هذا الملف يلخّص أسلوب التعليم، حالة المشروع الدقيقة في Git و Neon، والمكان الدقيق الذي تستأنف منه الجلسة القادمة بدون إعادة شرح أو تشتيت.

---

## 1. أسلوب التعليم وتفضيلات المستخدم (مهم جداً!)

- **دورك:** معلم خاص (Private Tutor) باللغة العربية بأسلوب واضح، عملي، ومختصر بدون حشو.
- **مستوى المستخدم:** أتقن أساسيات App Router، Next.js 16 (`cacheComponents: true`, `'use cache'`, `'use cache: private'`, `proxy.ts`, `Server Actions`, `useActionState`, `DAL`, `jose` JWT, `bcryptjs`)، و Drizzle + Neon.
- **أسلوب الشغل المفضّل:**
  - يفضّل المستخدم أن **تجهّز له الـ UI أولاً** ثم **يكتب هو الـ Logic بيده خطوة بخطوة** (ملف أو دالتان في كل مرة) ويطلب منك **`code review` مفصّلاً مع ذكر سبب كل خطأ**.
  - عند أي موضوع جديد/عميق (مثل `session.ts` أو `dal.ts`)، يفضّل **كتابة دالة دالة معاً مع شرح كل سطر ولماذا اخترناه**.
- **قواعد تصميم الـ UI (إلزامي قبل كتابة أي واجهة):**
  - اقرأ مهارات التصميم المحلية في `.agents/skills/`:
    - `.agents/skills/skill.md` (`frontend-design-fundamentals`)
    - `.agents/skills/references/tokens.md` و `review-checklist.md`
    - `.agents/skills/antialgorithm/SKILL.md` و `visuals.md`
  - استخدم **Design Tokens** المعرّفة في `app/globals.css` (`bg-ground`, `bg-surface`, `border-line`, `text-ink`, `text-ink-secondary`, `text-ink-muted`, `bg-accent` `#d99b38`, `text-danger`) — ممنوع الألوان العشوائية المكررة أو قوالب AI المكررة.
  - هوية المشروع البصرية: **منضدة صيانة هندسية (Workshop / CAD Bench)** — داكنة خافتة، واضحة، RTL عربية، أهداف لمس `>= 44px` (`min-h-11`)، نص أساسي `16px`.
- **قواعد المشروع الصارمة:**
  - `GEMINI.md` يُحمَّل تلقائياً ويُحيل إلى `ARCHITECTURE.md` (هيكلة `features/` + `app/` نحيف + ممنوع استيراد `db` داخل `app/` + Safe DTOs + Zero-Trust).
  - اقرأ التوثيق المحلي داخل `node_modules/next/dist/docs/` قبل استخدام أو شرح أي API لـ Next.js 16 (وفق `AGENTS.md`).

---

## 2. بيئة المشروع وحالة Git الحالية

- **Stack:** Next.js `16.4.6` (`cacheComponents: true`, `partialPrefetching: true`) + React `19.3.0` + TypeScript `5` + Tailwind CSS `4.3.3`
- **DB & Auth:** Neon PostgreSQL (`@neondatabase/serverless`) + `drizzle-orm` + `jose` (`6.3.0`) + `bcryptjs` (`3.0.3`)
- **Env:** `.env.local` يحتوي على `DATABASE_URL` و `AUTH_SECRET` (لا تعرض محتواه أبداً).
- **حالة Git:**
  - تم إنجاز ودمج **الإصدار `v1.0` بالكامل** (المراحل 0 إلى 6) على فرع `main` (`npx tsc --noEmit` و `pnpm lint` بدون أخطاء).
  - **الخطوة التالية في Git:** إنشاء فرع `fix/v1.1-security-hardening` من `main` لبداية **الإصدار `v1.1` (جاهزية الإطلاق لورشة تصليح حقيقية)**.
  - نتبع **GitHub Flow + Conventional Commits** (فرع لكل مرحلة → PR على GitHub → Merge إلى `main`).
- **ملاحظة تقنية:** عند التبديل بين فروع Git أثناء تشغيل `pnpm dev` قد يتلف كاش Turbopack؛ الحل إيقاف السيرفر وحذف `.next` ثم إعادة التشغيل.

---

## 3. ما تم إنجازه حتى الآن (مشروع ورشة الصيانة — `PLAN.md`)

- ✅ **المرحلة 0 — التصفير ووضع الدستور:**
  - حذف جميع ملفات الدروس والمشاريع القديمة وتأسيس `main` نظيف.
  - إنشاء `ARCHITECTURE.md` و `GEMINI.md` و `PLAN.md`.
- ✅ **المرحلة 1 — قاعدة البيانات (`feat/db-schema` — مدمجة):**
  - `db/index.ts` + `db/schema.ts`: 3 جداول في Neon:
    - `users` (`id`, `name`, `email`, `passwordHash`, `role`: `"admin" | "tech"`, `createdAt`)
    - `repairs` (`id`, `trackingCode`, `customerName`, `customerPhone`, `deviceModel`, `issueDescription`, `customerNote`, `status`: `"received" | "diagnosing" | "waiting_parts" | "ready" | "delivered"`, `estimatedCost`, `technicianId`, `createdAt`, `updatedAt`)
    - `repairLogs` (`id`, `repairId`, `actorId`, `fromStatus`, `toStatus`, `note`, `createdAt`)
  - `db/seed.ts`: تم تشغيله (Idempotent بـ `bcryptjs`):
    - مدير (`admin`): `admin@workshop.local` / `admin123`
    - تقني (`tech`): `tech@workshop.local` / `tech123`
    - تقنية (`tech`): `sara@workshop.local` / `tech123`
    - 5 أجهزة تجريبية (`RP-1001` إلى `RP-1005`) مع سجلاتها الأولية في `repair_logs`.
- ✅ **المرحلة 2 — المصادقة والـ DAL و `proxy.ts` (`feat/auth-dal` — مدمجة عبر PR #1):**
  - `app/globals.css`: Design Tokens موحّدة (`@theme`) + `:focus-visible` + `prefers-reduced-motion`.
  - `components/ui/submit-button.tsx`: زر إرسال عام بـ `useFormStatus()`.
  - `features/auth/password.ts`: `hashPassword` و `verifyPassword` بـ `bcryptjs`.
  - `features/auth/session.ts`: `signSessionToken`، `verifySessionToken`، `createSession`، `getSession`، `clearSession` بـ `jose` (`HS256` + كوكي `workshop_session` بخيارات `httpOnly`, `sameSite: "lax"`, `secure` في الإنتاج).
  - `features/auth/dal.ts`: `getCurrentUser()` (`"use cache: private"` + `cacheLife({ stale: 60 })` + Safe DTO بدون `passwordHash`) و `requireCurrentUser()`.
  - `features/auth/actions.ts`: `loginUser` و `logoutUser`.
  - `features/auth/components/device-blueprint.tsx` + `login-form.tsx` + `app/login/page.tsx`: واجهة دخول غير تقليدية بتخطيط منقسم ومخطط CAD SVG للقطع الداخلية لجهاز إلكتروني.
  - `proxy.ts`: حماية فورية بدون وميض على `["/dashboard/:path*", "/login"]`.
  - `app/dashboard/page.tsx`: صفحة اختبار أولية محمية بـ `<Suspense>` + `requireCurrentUser()` + زر `logoutUser`.
- ✅ **المرحلة 3 — لوحة الأجهزة الأساسية (`feat/repairs-dashboard` — مدمجة عبر PR #2):**
  - `app/globals.css` + `app/layout.tsx`: إضافة Design Tokens دلالية للمراحل الخمس (`stage-received` .. `stage-delivered`) + `@theme inline` للخطوط.
  - `features/repairs/types.ts`: `REPAIR_STATUS_META`، `isRepairStatus`، و Safe DTOs (`RepairListItem`, `TechnicianOption`, `RepairStatusCounts`).
  - `features/repairs/queries.ts`: `getTechnicians()` و `getRepairsForCurrentUser(status?)` مع دالة داخلية غير مُصدَّرة `fetchRepairsCached` (`"use cache"` + `cacheLife("minutes")` + `cacheTag("repairs")`) + `leftJoin` مع `users` + صلاحيات `admin`/`tech` + حساب `counts`.
  - `features/repairs/actions.ts`: `createRepairAction` و `updateRepairStatusAction` مع `requireCurrentUser()` + فحص الدور/الملكية + `updateTag("repairs")` و `updateTag(\`repair:\${code}\`)` + تسجيل `repair_logs` داخل `after()`.
  - `features/repairs/components/`: `status-filter-rail.tsx` (شريط المراحل والعدادات المتصل)، `create-repair-form.tsx` (مع إخفاء تلقائي لرسالة النجاح بعد 4 ثوانٍ + زر إغلاق)، `repairs-list.tsx` (`useOptimistic` + `useTransition` + شرطات المعايرة الخمس).
  - `app/dashboard/page.tsx`: Static Shell + `<Suspense>` يمرّر `searchParams` بدون `await` خارج الـ Suspense.
- ✅ **المرحلة 4 — صفحة التتبّع العامة + تفاصيل الجهاز و QR Code (`feat/public-tracking`):**
  - `features/tracking/types.ts` + `features/tracking/queries.ts`: `getPublicRepairByCode(code)` بـ `"use cache"` + `cacheLife("hours")` + `cacheTag(\`repair:\${normalizedCode}\`)` + Safe Public DTO بدون رقم الهاتف.
  - `features/tracking/components/tracking-timeline.tsx` + `app/track/[code]/page.tsx` + `not-found.tsx`: صفحة الزبون العامة بدون تسجيل دخول + خط زمني للمراحل الخمس + 404.
  - `features/repairs/queries.ts`: إضافة `getRepairById(repairId)` المحمية بـ `requireCurrentUser()` + فحص الدور/الملكية (`404` عند عدم الصلاحية) + جلب `repair_logs`.
  - `features/repairs/components/repair-status-select.tsx` + `repair-logs-list.tsx` + `features/tracking/components/tracking-qr-card.tsx` (`qrcode.react` + زر طباعة وصل الزبون بـ `print:` + زر النسخ) + `app/dashboard/[id]/page.tsx` + `not-found.tsx`.
- ✅ **المرحلة 5 — لمسة الذكاء الاصطناعي (`feat/ai-customer-summary` — مدمجة):**
  - `lib/ai.ts`: إعداد Vercel AI SDK (`ai` + `@ai-sdk/google` + Zod Structured Output عبر `Output.object`).
  - `features/repairs/actions.ts`: إضافة `generateCustomerNoteAction` محمية بـ `requireCurrentUser()` + فحص الدور/الملكية + `updateTag("repairs")` و `updateTag(\`repair:\${code}\`)` + تسجيل الحركة في `repair_logs` داخل `after()`.
  - `features/repairs/components/customer-note-generator.tsx` + ربطه في `app/dashboard/[id]/page.tsx` مع توليد مسودة واتساب وزر الإرسال والنسخ.
- ✅ **المرحلة 6 — التحقق النهائي والبناء الإنتاجي (`chore/production-polish` — مدمجة، ختام `v1.0`):**
  - إضافة صفحة الهبوط العامة `app/page.tsx` مع نموذج البحث الفوري `TrackingLookupForm`، وتنسيق العملة وتوقيت دمشق (`lib/format.ts`)، وتطبيع أرقام واتساب السورية (`lib/whatsapp.ts`).
  - نجاح `npx next typegen` و `npx tsc --noEmit` و `pnpm lint` و `pnpm build`.

---

## 4. من أين تبدأ الجلسة القادمة؟ (الخطوة التالية مباشرة)

### 🎯 الإصدار `v1.1` — المرحلة 7: تحصين الأمان والاستقرار وقاعدة البيانات (`fix/v1.1-security-hardening`)
> **تذكير مهم بأسلوب الشغل:** اكتب **ملفاً واحداً فقط في كل مرة** واشرحه بالتفصيل ثم انتظر موافقة المستخدم قبل الانتقال للملف التالي!
راجع تفاصيل المراحل 7–10 في `PLAN.md`:
1. إزالة الـ fallback secret في `features/auth/session.ts` وإلزام وجود `AUTH_SECRET` قوي في الإنتاج.
2. ترقية `generateTrackingCode()` في `features/repairs/actions.ts` (6 خانات أبجدية-رقمية + آلية Retry عند التصادم).
3. إضافة فهارس (`index`) في `db/schema.ts` على `repairs.technicianId` و `repairs.status` و `repairLogs.repairId` + `npx drizzle-kit push`.
4. إضافة Rate Limiting بسيط على `loginUser` و `generateCustomerNoteAction` + ضبط الموديل الافتراضي في `lib/ai.ts` إلى `gemini-2.5-flash`.

---

## 5. أوامر مفيدة للتحقق

```powershell
pnpm dev
npx drizzle-kit push
npx tsx db/seed.ts
npx next typegen
npx tsc --noEmit
pnpm build
```
