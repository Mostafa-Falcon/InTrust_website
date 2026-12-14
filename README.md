# InTrust Website

موقع InTrust التسويقي وبوابة طلبات انضمام السائقين.

## المتطلبات
- Node.js 20 أو أحدث
- npm

## التشغيل
```bash
npm ci
cp .env.example .env.local  # ثم استبدل القيم التجريبية بالقيم الفعلية
npm run dev
```

افتح `http://localhost:3000`.

## متغيرات البيئة
- `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: إعداد عميل Supabase العام في الموقع. أمان البيانات يعتمد على سياسات RLS، والمفتاح العام ليس بديلًا عنها.
- `NEXT_PUBLIC_SUPPORT_WHATSAPP`: رقم خدمة العملاء بصيغة دولية بدون `+` أو مسافات. لا يظهر زر واتساب إذا لم يتم ضبط الرقم.
- `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY`: يستخدمهما سكربت رفع APK المحلي فقط. المفتاح السري لا يوضع مطلقًا في `NEXT_PUBLIC_*` أو في المتصفح أو Git.

## فحص الإنتاج
```bash
npm run lint
npm run build
```

راجع `INTRUST_WEB_DOCUMENTATION_AR.md` لتفاصيل تدفق تسجيل السائق والميزات التي لا يجب الإعلان عنها قبل اكتمالها.

## تقرير المراجعة

راجع `docs/PROJECT_AUDIT_AND_ROADMAP_AR.md` داخل حزمة InTrust المشتركة لمعرفة نتائج فحص التطبيق وقاعدة البيانات والموقع وخطة الاستكمال.
