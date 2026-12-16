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
  - تم إصدار `v1.0.0` وإنجاز ودمج **المراحل 7 و 8 من `v1.1`** على `main` عبر PR #6 و PR #7 مع تفعيل GitHub Actions CI (`.github/workflows/ci.yml` — أخضر ✓)، وإنجاز **المرحلة 9** على فرع `feat/v1.1-dashboard-search`.
  - **الخطوة التالية في Git:** بعد دمج PR المرحلة 9 في `main`، إنشاء فرع `feat/v1.1-workshop-ops` لبداية **المرحلة 10 (التشغيل الكامل، إدارة الطاقم، والاختبارات)**.
  - نتبع **GitHub Flow + Conventional Commits** (فرع لكل مرحلة → PR على GitHub + CI أخضر → Merge إلى `main`).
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
- ✅ **المرحلة 7 (`v1.1`) — تحصين الأمان والاستقرار و CI (`fix/v1.1-security-hardening` — مدمجة عبر PR #6):**
  - `features/auth/session.ts`: إلزام وجود `AUTH_SECRET` (32+ حرفاً) في الإنتاج ومنع fallback secret.
  - `lib/rate-limit.ts` + `features/auth/actions.ts` + `features/repairs/actions.ts`: Rate Limiting على `loginUser` (IP + email) وعلى `generateCustomerNoteAction`.
  - `features/repairs/actions.ts`: ترقية `generateTrackingCode()` إلى 6 خانات أبجدية-رقمية (`RP-7K4M9X`) بدون أحرف متشابهة + آلية Retry عند خطأ `23505`.
  - `db/schema.ts`: إضافة 3 فهارس (`repairs_technician_id_idx`, `repairs_status_idx`, `repair_logs_repair_id_idx`) وتطبيقها على Neon (`drizzle-kit push`).
  - `lib/ai.ts`: الموديل الافتراضي `gemini-2.5-flash`.
  - `.github/workflows/ci.yml` + `pnpm-workspace.yaml` (`esbuild: true`): تفعيل CI تلقائي على `push`/`PR` (`typegen` + `tsc` + `lint` + `build`).
- ✅ **المرحلة 8 (`v1.1`) — تعديل التذكرة والملاحظة اليدوية (`feat/v1.1-repair-editing` — مدمجة عبر PR #7):**
  - `features/repairs/actions.ts`: إضافة `saveCustomerNoteAction` و `updateRepairDetailsAction` (مع حصر تغيير `technicianId` بالمدير فقط + تسجيل التغييرات الفعلية في `repair_logs` عبر `after()` + `updateTag`).
  - `features/repairs/components/customer-note-generator.tsx`: شريط تبديل بين «توليد عبر Gemini» و «كتابة يدوية» مع زر واتساب.
  - `features/repairs/components/edit-repair-form.tsx` + `app/dashboard/[id]/page.tsx`: نموذج تعديل قابل للفتح والإغلاق داخل تفاصيل التذكرة.
  - **اختبار حيّ عبر المتصفح (`browser` QA):** نجحت كل المسارات بحساب تقني (`TECH VIEW`) مع `0` أخطاء Console و `0` أخطاء شبكة.
- ✅ **المرحلة 9 (`v1.1`) — البحث والترقيم في لوحة الورشة (`feat/v1.1-dashboard-search`):**
  - `features/repairs/queries.ts`: ترقية `getRepairsForCurrentUser({ status, query, page, pageSize })` للبحث بـ `ilike` (مع تهريب محارف الـ wildcard) والترقيم بـ `limit`/`offset` وحساب العدادات بـ `GROUP BY` في Neon، مع كاش للتصفح العادي + إضافة `fetchTechniciansCached` (`"use cache"` + `cacheLife("minutes")` + `cacheTag("technicians")`).
  - `features/repairs/dashboard-url.ts`: دالة موحّدة `buildDashboardHref` لبناء روابط `/dashboard`.
  - `features/repairs/components/repairs-search-bar.tsx` + `pagination-controls.tsx` + تحديث `status-filter-rail.tsx` و `repairs-list.tsx` + ربطها في `app/dashboard/page.tsx`: Server Components بالكامل مع `<Form action="/dashboard">` من `next/form`.
  - **اختبار حيّ عبر المتصفح (`browser` QA):** نجحت كل مسارات البحث والترقيم ودمج الفلاتر و Clamp الصفحات بحساب `ADMIN VIEW` مع `0` أخطاء Console و `0` أخطاء شبكة.

---

## 4. من أين تبدأ الجلسة القادمة؟ (الخطوة التالية مباشرة)

### 🎯 الإصدار `v1.1` — المرحلة 10: التشغيل الكامل، إدارة الطاقم، والاختبارات (`feat/v1.1-workshop-ops`)
> **تذكير مهم بأسلوب الشغل:** اكتب **ملفاً واحداً فقط في كل مرة** واشرحه بالتفصيل ثم انتظر موافقة المستخدم قبل الانتقال للملف التالي!
> **تذكير تقني مهم للمرحلة 10:** عند إضافة أو تعديل تقني في صفحة إدارة الطاقم `/dashboard/staff`، تذكّر استدعاء `updateTag("technicians")` لتحديث كاش `fetchTechniciansCached` فوراً!

راجع تفاصيل المرحلة 10 في `PLAN.md`:
1. إضافة حالة `cancelled` (ملغى / تعذّر الإصلاح) + تخصيص بيانات الورشة في وصل الطباعة عبر متغيرات البيئة.
2. بناء صفحة إدارة الطاقم `/dashboard/staff` المحمية للمدير فقط (إضافة تقني / تغيير كلمة المرور + `updateTag("technicians")`).
3. إضافة اختبارات آلية (`unit` / `integration`) لصلاحيات `admin`/`tech`، تطبيع أرقام واتساب، والتحقق من الـ Actions الحرجة.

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
