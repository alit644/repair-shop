# ARCHITECTURE.md — دستور هيكلة المشروع وقابلية التوسّع

> هذا الملف هو المرجع الصارم لهيكلة المشروع. أي كود جديد يُكتب أو يُراجع (`code review`) يجب أن يلتزم بجميع القواعد أدناه بدون استثناء.

---

## 1. هيكلة المجلدات (Feature-Based + `app/` نحيف)

```text
├── app/                   ← Routing + Layouts + Static UI Shells فقط (لا منطق DB هنا!)
├── features/              ← قلب المشروع: كل ميزة عمل في مجلد مستقل
│   ├── auth/              ← password.ts, session.ts, dal.ts, actions.ts, components/
│   ├── repairs/           ← queries.ts, actions.ts, types.ts, components/
│   └── tracking/          ← queries.ts, components/
├── db/                    ← index.ts, schema.ts, seed.ts فقط
├── components/ui/         ← مكونات عامة قابلة لإعادة الاستخدام فقط (SubmitButton, Badge...)
├── lib/                   ← أدوات عامة مستقلة (ai.ts, format.ts...)
└── proxy.ts               ← توجيه سريع فقط (Optimistic Redirects)
```

**الهدف:** إضافة أي ميزة جديدة مستقبلاً (مثل `features/invoices/` أو `features/parts/`) تتم بإنشاء مجلد مستقل بدون تضخيم أو كسر الميزات القائمة.

---

## 2. قاعدة اتجاه الاستيراد (Dependency Direction)

```text
app/ ──► features/ ──► db/ & lib/
  │          │
  └──────────┴──► components/ui/
```

- `app/` يستورد من `features/` و `components/ui/` **فقط**. **ممنوع** استيراد `db` داخل `app/` نهائياً.
- `features/<A>/` يستورد من `db/` و `lib/` و `components/ui/`. يُمنع الدخول إلى الملفات الداخلية لميزة أخرى `features/<B>/` إلا عبر واجهتها المعتمدة (مثل `features/auth/dal.ts`).
- `db/` و `lib/` لا تستورد أبداً من `app/` أو `features/`.

---

## 3. قواعد الأمان والبيانات (Zero-Trust + Safe DTOs)

- **لا `SELECT *` لجدول المستخدمين:** كل استعلام على `users` يحدد الأعمدة الآمنة صراحةً (`id, name, email, role, createdAt`) حتى لا يخرج `passwordHash` من قاعدة البيانات أصلاً.
- **حماية مزدوجة (Defense in Depth):**
  - `proxy.ts`: فحص سريع للكوكي فقط (Optimistic Check) بدون أي استعلام من Neon.
  - **DAL + Server Actions:** كل استعلام خاص وكل `Server Action` يتحقق بنفسه من `requireCurrentUser()` + الدور (`admin` / `tech`) + الملكية قبل لمس قاعدة البيانات.
- **لا نثق بالـ Client:** لا نقبل `userId` أو `role` من `FormData` أبداً؛ تُؤخذ الهوية من الجلسة الموقّعة فقط.

---

## 4. قواعد Next.js 16 و Cache Components (`cacheComponents: true`)

- `page.tsx` تبقى **Static Shell** قدر الإمكان، وأي قراءة ديناميكية (`cookies`, `params`, `searchParams`, استعلامات DB) تُغلف داخل **`<Suspense>`** مع Skeleton مناسب.
- البيانات العامة (مثل `/track/[code]`) تستخدم `"use cache"` + `cacheLife` + `cacheTag(\`repair:\${code}\`)`.
- البيانات الشخصية تستخدم `"use cache: private"` في الـ DAL (أو تمرّر `userId` لدالة `"use cache"` داخلية غير مُصدّرة).
- **ممنوع** وضع إيميلات أو كلمات مرور أو أسرار داخل `cacheTag` أو معاملات دوال الكاش (تُخزَّن كنص صريح).

---

## 5. قواعد React (Server-First)

- كل مكوّن هو **Server Component افتراضياً**.
- `"use client"` تُضاف فقط في **أصغر مكوّن ورقي (Leaf Component)** يحتاج تفاعلاً (`useActionState`, `useOptimistic`, `useFormStatus`).

---

## 6. قواعد Server Actions والعمليات الخلفية

- كل `Server Action` يتحقق من صحة المدخلات قبل لمس قاعدة البيانات، ويُرجع شكلاً موحّداً للحالة (`{ error?: string; fields?: ... }`).
- العمليات الجانبية غير الحرجة (مثل تسجيل سجل التغييرات `repair_logs` أو إرسال تنبيه) توضع داخل **`after()`** من `next/server` حتى لا تبطئ استجابة المستخدم.
- بعد أي تعديل في قاعدة البيانات يُحدَّث الكاش فوراً بـ `updateTag(...)`.
- لا يُوضع `redirect()` داخل `try/catch`.

---

## قائمة التحقق السريعة عند كل `code review`

- [ ] لا يوجد استيراد لـ `db` داخل `app/`.
- [ ] كل قراءة ديناميكية أو كوكيز موضوعة داخل `<Suspense>`.
- [ ] كل `Server Action` محمي يتحقق من الجلسة والدور والملكية.
- [ ] لا توجد حقول حساسة (`passwordHash`) تُرجَع من أي استعلام أو تُمرَّر للـ Client.
- [ ] لا يوجد `"use client"` إلا عند الحاجة الفعلية.
- [ ] تم تحديث الكاش بـ `updateTag(...)` وتسجيل المهام الجانبية عبر `after()`.
