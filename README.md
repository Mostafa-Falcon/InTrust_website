# InTrust Website

موقع InTrust التسويقي وبوابة طلبات انضمام السائقين.

## المتطلبات
- Node.js 20 أو أحدث
- npm

## التشغيل
```bash
npm ci
cp .env.example .env.local
npm run dev
```

افتح `http://localhost:3000`.

## متغيرات البيئة
- `NEXT_PUBLIC_SUPPORT_WHATSAPP`: رقم خدمة العملاء بصيغة دولية بدون `+` أو مسافات. لا يظهر زر واتساب إذا لم يتم ضبط الرقم.
- `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY`: يستخدمهما سكربت رفع APK المحلي فقط، ولا تضفهما إلى `NEXT_PUBLIC_*` ولا تضعهما في ملفات المشروع أو Git.

## فحص الإنتاج
```bash
npm run lint
npm run build
```

راجع `INTRUST_WEB_DOCUMENTATION_AR.md` لتفاصيل تدفق تسجيل السائق والميزات التي لا يجب الإعلان عنها قبل اكتمالها.
