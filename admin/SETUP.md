# تشغيل لوحة التحكم (`/admin/`) على Cloudflare Pages + D1

تم بناء الـ Backend بالكامل داخل `_worker.js` مع قاعدة بيانات **Cloudflare D1** بدون أي مكتبات خارجية (تشفير كلمات المرور بـ PBKDF2 وجلسات `HttpOnly; SameSite=Strict` عبر Web Crypto API).

## خطوات التفعيل على Cloudflare (مرة واحدة فقط)

1. أنشئ قاعدة بيانات D1:
   ```bash
   npx wrangler d1 create koura-db
   ```
2. انسخ الـ `database_id` الذي سيظهر وضعه في ملف `wrangler.toml`.
3. طبّق الجداول والبيانات الأولية:
   ```bash
   npx wrangler d1 execute koura-db --remote --file=./db/schema.sql
   ```
4. في لوحة تحكم Cloudflare:
   - ادخل على مشروع **Pages** الخاص بـ `koura.top`.
   - `Settings` → `Functions` → `D1 database bindings` → أضف Binding:
     - **Variable name:** `DB`
     - **D1 database:** `koura-db`
5. أعد نشر الموقع (Deploy).
6. افتح `https://koura.top/admin/`:
   - في أول زيارة سيظهر لك نموذج **إعداد حساب الأدمن الأول**.
   - بمجرد إنشاء الحساب يُغلق مسار `/api/auth/setup` تلقائياً ولن يظهر لأي شخص بعدك.
