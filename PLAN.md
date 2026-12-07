# PLAN.md — خطة تنفيذ نظام ورشة الصيانة (Repair Shop MVP)

> خطة تنفيذ عملية ومرتّبة خطوة بخطوة، ملتزمة بالكامل بدستور المشروع في [ARCHITECTURE.md](./ARCHITECTURE.md) و [GEMINI.md](./GEMINI.md).

---

## نظرة عامة على النظام

- **المسارات (`app/`):**
  - `/login` — تسجيل دخول التقنيين والمدير.
  - `/dashboard` — لوحة إدارة الأجهزة (للمدير كل الأجهزة، وللتقني الأجهزة المسندة له فقط).
  - `/dashboard/[id]` — تفاصيل الجهاز، سجل الحركات (`repair_logs`)، ورابط/QR التتبّع.
  - `/track/[code]` — صفحة تتبّع عامة للزبون بدون تسجيل دخول (يفتحها عبر الـ QR Code).
- **الميزات (`features/`):**
  - `features/auth/` — كلمات المرور (`scrypt`)، الجلسات (`jose` JWT)، الـ DAL (`'use cache: private'`)، و `actions.ts`.
  - `features/repairs/` — استعلامات الأجهزة، إضافة جهاز، تحديث الحالة (`useOptimistic` + `after()` لكتابة `repair_logs`)، والتحقق من الدور والملكية.
  - `features/tracking/` — استعلام التتبّع العام (`'use cache'` + `cacheTag(\`repair:\${code}\`)`) بدون كشف أي بيانات حساسة.

---

## المرحلة 0 — نقطة الانطلاق (Git Baseline)
- **الهدف:** تثبيت الحالة النظيفة للمشروع على `main` قبل كتابة أي ميزة.
- **الخطوات:**
  - [x] فحص `git status` والتأكد من عدم تتبّع `.env.local`.
  - [x] عمل Commit نظيف: `chore(setup): initialize clean repair shop workspace`.

---

## المرحلة 1 — قاعدة البيانات (`feat/db-schema`)
- **الهدف:** إنشاء الجداول الثلاثة في Neon PostgreSQL عبر Drizzle ORM وتعبئة بيانات أولية (Seed).
- **الملفات:**
  - `db/index.ts` — اتصال Neon + Drizzle.
  - `db/schema.ts` — الجداول الثلاثة:
    1. **`users`**: `id`, `name`, `email` (unique), `passwordHash`, `role` (`"admin" | "tech"`), `createdAt`.
    2. **`repairs`**: `id`, `trackingCode` (unique، مثل `RP-4092`), `customerName`, `customerPhone`, `deviceModel`, `issueDescription`, `customerNote` (الملخّص المفهوم للزبون), `status` (`"received" | "diagnosing" | "waiting_parts" | "ready" | "delivered"`), `estimatedCost` (integer), `technicianId` (FK → `users.id`), `createdAt`, `updatedAt`.
    3. **`repairLogs`**: `id`, `repairId` (FK → `repairs.id`, cascade), `actorId` (FK → `users.id`), `fromStatus`, `toStatus`, `note`, `createdAt`.
  - `db/seed.ts` — إنشاء حساب `admin` + حساب `tech` + 5 أجهزة تجريبية.
- **شرط الإنجاز (Done):**
  - [x] تشغيل `npx drizzle-kit push` بنجاح.
  - [x] تشغيل `db/seed.ts` بنجاح.
  - [x] `npx tsc --noEmit` بدون أخطاء + Merge إلى `main`.

---

## المرحلة 2 — المصادقة والـ DAL و `proxy.ts` (`feat/auth-dal`)
- **الهدف:** حماية لوحة الورشة بجلسات JWT آمنة + تحويل فوري بدون وميض.
- **الملفات:**
  - `features/auth/password.ts` — `hashPassword` و `verifyPassword` باستخدام `crypto.scrypt` + `timingSafeEqual`.
  - `features/auth/session.ts` — `signSessionToken`، `verifySessionToken`، `createSession`، `getSession`، `clearSession` باستخدام `jose` (`HS256` + `HttpOnly` cookie).
  - `features/auth/dal.ts` — `getCurrentUser()` (`"use cache: private"` + Safe DTO بدون `passwordHash`) و `requireCurrentUser()`.
  - `features/auth/actions.ts` — `loginAction` و `logoutAction`.
  - `features/auth/components/login-form.tsx` — نموذج الدخول بـ `useActionState`.
  - `app/login/page.tsx` — صفحة تسجيل الدخول (Static Shell).
  - `proxy.ts` — فحص سريع للكوكي على `/dashboard/:path*` و `/login`.
- **شرط الإنجاز (Done):**
  - [x] زيارة `/dashboard` بدون تسجيل تحوّل فوراً إلى `/login` عبر `proxy.ts`.
  - [x] تسجيل الدخول بحساب `admin` أو `tech` ينشئ كوكي `HttpOnly` ويحوّل إلى `/dashboard`.
  - [x] `code review` وفق قائمة [ARCHITECTURE.md](./ARCHITECTURE.md) + `tsc --noEmit`.

---

## المرحلة 3 — لوحة الأجهزة الأساسية (`feat/repairs-dashboard`)
- **الهدف:** عرض الأجهزة حسب الدور (`admin` يرى الكل، `tech` يرى أجهزته فقط) + استلام جهاز جديد + تحديث الحالة.
- **الملفات:**
  - `components/ui/submit-button.tsx` — زر إرسال عام بـ `useFormStatus`.
  - `features/repairs/types.ts` — ثوابت الحالات والتسميات العربية والألوان.
  - `features/repairs/queries.ts` — `getRepairsForCurrentUser(status?)` و `getRepairById(id)` و `getTechnicians()`.
  - `features/repairs/actions.ts`:
    - `createRepairAction`: يتحقق من الجلسة ← يولّد `trackingCode` فريد (`RP-XXXX`) ← يحفظ في Neon ← `updateTag(...)`.
    - `updateRepairStatusAction`: يتحقق من الجلسة والملكية/الدور ← يحدّث الحالة ← `updateTag("repairs", \`repair:\${trackingCode}\`)` ← يسجّل الحركة في `repair_logs` داخل **`after()`**.
  - `features/repairs/components/` — نموذج استلام جهاز جديد + بطاقات/صفوف الأجهزة مع `useOptimistic` لتغيير الحالة فوراً.
  - `app/dashboard/page.tsx` — Static Shell + `<Suspense>` + فلترة بالحالة + عدادات.
- **شرط الإنجاز (Done):**
  - [ ] المدير يرى كل الأجهزة والتقني يرى أجهزته فقط.
  - [ ] تغيير الحالة يحدّث الواجهة فوراً ويسجّل صفاً جديداً في `repair_logs` عبر `after()`.

---

## المرحلة 4 — صفحة التتبّع العامة + QR Code (`feat/public-tracking`)
- **الهدف:** صفحة عامة سريعة جداً للزبون عبر رابط أو QR Code بدون تسجيل دخول.
- **الملفات:**
  - `features/tracking/queries.ts` — `getPublicRepairByCode(code)` مع `"use cache"` + `cacheLife("hours")` + `cacheTag(\`repair:\${code}\`)` (تُرجع فقط الحقول العامة الآمنة: بدون رقم الهاتف أو بيانات داخلية!).
  - `app/track/[code]/page.tsx` — Static Shell + `<Suspense>` + خط زمني واضح لحالة الجهاز + `notFound()`.
  - `app/track/[code]/not-found.tsx` — واجهة 404 أنيقة عند إدخال كود غير موجود.
  - `app/dashboard/[id]/page.tsx` — تفاصيل الجهاز + عرض `repair_logs` + توليد **QR Code** يفتح `/track/[code]`.
- **شرط الإنجاز (Done):**
  - [ ] فتح `/track/RP-XXXX` في نافذة متخفّية يعمل بدون تسجيل دخول.
  - [ ] عند تغيير حالة الجهاز من `/dashboard` تتحدّث صفحة `/track/RP-XXXX` فوراً بفضل `updateTag`.

---

## المرحلة 5 — لمسة الذكاء الاصطناعي (`feat/ai-customer-summary`)
- **الهدف:** زر للفني يحوّل ملاحظته التقنية إلى ملخّص واضح ومهذب للزبون + رسالة واتساب جاهزة.
- **الملفات:**
  - `lib/ai.ts` — إعداد Vercel AI SDK (`ai` + المزوّد المختار).
  - `features/repairs/actions.ts` — إضافة `generateCustomerNoteAction` (محمي بالجلسة + Structured Output بـ Zod).
  - تحديث `app/dashboard/[id]/page.tsx` بزر "توليد ملخّص للزبون".
- **شرط الإنجاز (Done):**
  - [ ] الزر محمي بالجلسة، ويحفظ الملخّص في `customerNote` ليظهر للزبون في `/track/[code]`.

---

## المرحلة 6 — التحقق النهائي والبناء الإنتاجي (`chore/production-polish`)
- **الهدف:** التأكد أن التطبيق جاهز للإنتاج بالكامل.
- **الخطوات:**
  - [ ] تفعيل `reactCompiler: true` في `next.config.ts` (اختياري).
  - [ ] تشغيل `npx next typegen` و `npx tsc --noEmit`.
  - [ ] تشغيل `pnpm build` وفحص تقرير المسارات (Static / Cached / Dynamic).
