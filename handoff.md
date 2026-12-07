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
  - تم دمج PR #1 (`feat/auth-dal`) في `main` (`09d63ef`).
  - **الفرع النشط حالياً:** `feat/repairs-dashboard` (جاهز لبداية المرحلة 3).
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

---

## 4. من أين تبدأ الجلسة القادمة؟ (الخطوة التالية مباشرة)

### 🎯 المرحلة 3 — لوحة الأجهزة الأساسية (على الفرع النشط `feat/repairs-dashboard`)
راجع تفاصيلها الكاملة في `PLAN.md`:
1. **`features/repairs/types.ts`**: ثوابت الحالات الخمس، التسميات العربية، وألوانها من Tokens.
2. **واجهة `/dashboard` (تُبنى أولاً بتصميم منضدة الصيانة وفق مهارات التصميم):**
   - عدادات الحالات + تبويبات فلترة (`searchParams` داخل `<Suspense>`).
   - نموذج استلام جهاز جديد (`createRepairAction` — مع توليد `trackingCode` مثل `RP-XXXX` واختيار التقني للمدير).
   - قائمة/جدول الأجهزة مع تغيير الحالة الفوري بـ **`useOptimistic`**.
3. **`features/repairs/queries.ts`**:
   - `getRepairsForCurrentUser(status?)`: المدير يرى كل الأجهزة، والتقني يرى الأجهزة المسندة له فقط (`where(eq(repairs.technicianId, user.id))`).
   - `getTechnicians()`: قائمة التقنيين الآمنة (`id`, `name` فقط) لقائمة الإسناد.
4. **`features/repairs/actions.ts`**:
   - `createRepairAction`: تحقق من `requireCurrentUser()` + Validation + توليد `trackingCode` + `updateTag(...)` + تسجيل أولي في `repair_logs` داخل **`after()`**.
   - `updateRepairStatusAction`: تحقق من `requireCurrentUser()` + فحص الدور/الملكية + تحديث Neon + `updateTag(...)` + تسجيل الحركة في `repair_logs` داخل **`after()`** من `next/server`.

### 🔜 المراحل المتبقية بعد المرحلة 3 (في `PLAN.md`):
- **المرحلة 4 (`feat/public-tracking`):** صفحة الزبون العامة `/track/[code]` بـ `"use cache"` + `cacheTag(\`repair:\${code}\`)` + `notFound()` + صفحة `/dashboard/[id]` مع سجل الحركات و **QR Code**.
- **المرحلة 5 (`feat/ai-customer-summary`):** Vercel AI SDK (`ai`) لتوليد ملخّص واضح للزبون من ملاحظة الفني التقنية.
- **المرحلة 6 (`chore/production-polish`):** `reactCompiler: true` + `pnpm build` وفحص تقرير المسارات.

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
