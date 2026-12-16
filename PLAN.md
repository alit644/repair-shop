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
  - [x] المدير يرى كل الأجهزة والتقني يرى أجهزته فقط.
  - [x] تغيير الحالة يحدّث الواجهة فوراً ويسجّل صفاً جديداً في `repair_logs` عبر `after()`.

---

## المرحلة 4 — صفحة التتبّع العامة + QR Code (`feat/public-tracking`)
- **الهدف:** صفحة عامة سريعة جداً للزبون عبر رابط أو QR Code بدون تسجيل دخول.
- **الملفات:**
  - `features/tracking/queries.ts` — `getPublicRepairByCode(code)` مع `"use cache"` + `cacheLife("hours")` + `cacheTag(\`repair:\${code}\`)` (تُرجع فقط الحقول العامة الآمنة: بدون رقم الهاتف أو بيانات داخلية!).
  - `app/track/[code]/page.tsx` — Static Shell + `<Suspense>` + خط زمني واضح لحالة الجهاز + `notFound()`.
  - `app/track/[code]/not-found.tsx` — واجهة 404 أنيقة عند إدخال كود غير موجود.
  - `app/dashboard/[id]/page.tsx` — تفاصيل الجهاز + عرض `repair_logs` + توليد **QR Code** يفتح `/track/[code]`.
- **شرط الإنجاز (Done):**
  - [x] فتح `/track/RP-XXXX` في نافذة متخفّية يعمل بدون تسجيل دخول.
  - [x] عند تغيير حالة الجهاز من `/dashboard` تتحدّث صفحة `/track/RP-XXXX` فوراً بفضل `updateTag`.

---

## المرحلة 5 — لمسة الذكاء الاصطناعي (`feat/ai-customer-summary`)
- **الهدف:** زر للفني يحوّل ملاحظته التقنية إلى ملخّص واضح ومهذب للزبون + رسالة واتساب جاهزة.
- **الملفات:**
  - `lib/ai.ts` — إعداد Vercel AI SDK (`ai` + المزوّد المختار).
  - `features/repairs/actions.ts` — إضافة `generateCustomerNoteAction` (محمي بالجلسة + Structured Output بـ Zod).
  - تحديث `app/dashboard/[id]/page.tsx` بزر "توليد ملخّص للزبون".
- **شرط الإنجاز (Done):**
  - [x] الزر محمي بالجلسة، ويحفظ الملخّص في `customerNote` ليظهر للزبون في `/track/[code]`.

---

## المرحلة 6 — التحقق النهائي والبناء الإنتاجي (`chore/production-polish`) — ✅ `v1.0`
- **الهدف:** التأكد أن التطبيق جاهز للإنتاج بالكامل.
- **الخطوات:**
  - [ ] تفعيل `reactCompiler: true` في `next.config.ts` (اختياري).
  - [x] تشغيل `npx next typegen` و `npx tsc --noEmit`.
  - [x] تشغيل `pnpm build` وفحص تقرير المسارات (Static / Cached / Dynamic).

---

# الإصدار `v1.1` — جاهزية الإطلاق لورشة تصليح حقيقية (Workshop Launch Readiness)

> هدف `v1.1`: إغلاق ثغرات الأمان والاستقرار، وإضافة الأدوات اليومية التي لا غنى عنها لتشغيل الورشة فعلياً مع زبائن حقيقيين، مع الالتزام الكامل بـ [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## المرحلة 7 — تحصين الأمان والاستقرار وقاعدة البيانات (`fix/v1.1-security-hardening`) — ✅ مدمجة (PR #6)
- **الهدف:** إزالة أي نقاط ضعف حرجة قبل النشر الفعلي على بيئة الإنتاج.
- **الملفات والخطوات:**
  - [x] `features/auth/session.ts` — إزالة `dev-only-fallback-secret` في الإنتاج، ورمي `Error` صريح إذا كان `AUTH_SECRET` مفقوداً أو أقصر من 32 حرفاً.
  - [x] `features/repairs/actions.ts` — ترقية `generateTrackingCode()` إلى رمز أبجدي-رقمي من 6 خانات (مثل `RP-7K4M9X` بدون أحرف متشابهة كـ `0/O/1/I`) + آلية إعادة محاولة (Retry) عند خطأ `UNIQUE violation`.
  - [x] `db/schema.ts` — إضافة فهارس (`index`) على `repairs.technicianId` و `repairs.status` و `repairLogs.repairId` + تشغيل `npx drizzle-kit push`.
  - [x] `lib/rate-limit.ts` + `features/auth/actions.ts` + `features/repairs/actions.ts` — إضافة Rate Limiting بسيط على `loginUser` و `generateCustomerNoteAction`.
  - [x] `lib/ai.ts` — ضبط الموديل الافتراضي إلى `gemini-2.5-flash` (أسرع وأقل تكلفة للتلخيص) مع بقاء `GEMINI_MODEL` قابلاً للتخصيص.
  - [x] `.github/workflows/ci.yml` + `pnpm-workspace.yaml` — إعداد GitHub Actions CI (`typegen` + `tsc` + `lint` + `build`).
- **شرط الإنجاز (Done):**
  - [x] التطبيق يرفض التشغيل في الإنتاج بدون `AUTH_SECRET` قوي.
  - [x] توليد `trackingCode` محمي ضد التصادم والتخمين، وفهارس DB مطبّقة على Neon.
  - [x] `npx tsc --noEmit` و `pnpm lint` و `pnpm build` و GitHub CI بدون أخطاء + Merge إلى `main`.

---

## المرحلة 8 — تعديل التذكرة والملاحظة اليدوية (`feat/v1.1-repair-editing`) — ✅ مدمجة (PR #7)
- **الهدف:** تمكين الطاقم من تحديث بيانات التذكرة بعد الفحص (التكلفة، إسناد التقني، تصحيح البيانات) وكتابة ملاحظة الزبون يدوياً بدون الاعتماد الحصري على AI.
- **الملفات والخطوات:**
  - [x] `features/repairs/actions.ts`:
    - `updateRepairDetailsAction`: تحديث `estimatedCost`، `technicianId` (للمدير فقط)، وبيانات الجهاز/الزبون عند التصحيح، مع فحص الجلسة والدور والملكية + `updateTag` + تسجيل التعديل في `repair_logs` عبر `after()`.
    - `saveCustomerNoteAction`: حفظ `customerNote` يدوياً مباشرة (كبديل سريع عند تعذّر AI أو للتحديثات القصيرة).
  - [x] `features/repairs/components/` — إضافة نموذج تعديل التذكرة في صفحة التفاصيل (`edit-repair-form.tsx`) + حفظ يدوي داخل `customer-note-generator.tsx`.
  - [x] `app/dashboard/[id]/page.tsx` — ربط نموذج التعديل وتمرير قائمة التقنيين للمدير.
- **شرط الإنجاز (Done):**
  - [x] المدير يستطيع إسناد/نقل أي تذكرة لتقني آخر وتعديل التكلفة بعد الفحص.
  - [x] الفني يستطيع حفظ ملاحظة للزبون يدوياً أو عبر Gemini، وتظهر فوراً في `/track/[code]`.
  - [x] `code review` وفق [ARCHITECTURE.md](./ARCHITECTURE.md) + `tsc --noEmit` + `pnpm lint`.

---

## المرحلة 9 — البحث والترقيم في لوحة الورشة (`feat/v1.1-dashboard-search`) — ✅ مكتملة
- **الهدف:** بقاء لوحة `/dashboard` سريعة وقابلة للاستخدام مع مئات وآلاف التذاكر.
- **الملفات والخطوات:**
  - [x] `features/repairs/queries.ts` — دعم البحث (`q`: رمز التتبّع، اسم الزبون، رقم الجوال، موديل الجهاز) والترقيم (`page`, `pageSize`) على مستوى SQL في Neon بدلاً من تحميل كل الجدول في الذاكرة + كاش قائمة التقنيين (`cacheTag("technicians")`).
  - [x] `features/repairs/dashboard-url.ts` + `features/repairs/components/` — بناء روابط موحّدة (`buildDashboardHref`)، شريط بحث بـ `next/form` (`repairs-search-bar.tsx`)، أزرار ترقيم (`pagination-controls.tsx`)، وتحديث `status-filter-rail.tsx` و `repairs-list.tsx`.
  - [x] `app/dashboard/page.tsx` — قراءة `q` و `page` داخل `<Suspense>` وتمريرها للاستعلام.
- **شرط الإنجاز (Done):**
  - [x] البحث برقم الجوال أو الاسم أو `RP-XXXX` يعيد النتائج الدقيقة حسب صلاحية المستخدم (`admin`/`tech`).
  - [x] الترقيم يعمل بسلاسة مع الفلترة بالحالة والبحث (تم التحقق عبر `browser` QA + `tsc` + `lint` + `build`).

---

## المرحلة 10 — التشغيل الكامل، إدارة الطاقم، والاختبارات (`feat/v1.1-workshop-ops`)
- **الهدف:** إتمام الأدوات الإدارية للورشة وتثبيت الجودة باختبارات آلية قبل الإطلاق الرسمي.
- **الملفات والخطوات:**
  - [ ] `db/schema.ts` + `features/repairs/types.ts` — إضافة حالة `cancelled` (ملغى / تعذّر الإصلاح) + دعم تخصيص اسم/هاتف/عنوان الورشة في وصل الطباعة عبر متغيرات البيئة.
  - [ ] `features/users/` (أو ضمن `features/auth/`) + `app/dashboard/staff/page.tsx` — صفحة محمية للمدير فقط لإضافة تقني جديد أو تغيير كلمة المرور (بدون الحاجة لتعديل DB يدوياً).
  - [ ] اختبارات آلية (`unit` / `integration`) لصلاحيات `admin`/`tech`، تطبيع أرقام واتساب، والتحقق من الـ Actions الحرجة.
  - [ ] مراجعة نهائية لحسابات الإنتاج (حذف/تغيير حسابات `seed` التجريبية) + `npx next typegen` + `npx tsc --noEmit` + `pnpm lint` + `pnpm build`.
- **شرط الإنجاز (Done):**
  - [ ] جميع الاختبارات و `tsc` و `lint` و `build` تمرّ بنجاح.
  - [ ] الورشة قادرة على العمل يومياً بالكامل دون أي تدخّل يدوي في قاعدة البيانات.
